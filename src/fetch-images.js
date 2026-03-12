import pLimit from 'p-limit';

const TOKEN_URL = 'https://api.ebay.com/identity/v1/oauth2/token';
const BROWSE_URL = 'https://api.ebay.com/buy/browse/v1/item';
const SCOPE = 'https://api.ebay.com/oauth/api_scope';

let cachedToken = null;
let tokenExpiresAt = 0;

/**
 * Get an OAuth application token using client credentials.
 */
async function getToken(clientId, clientSecret) {
  if (cachedToken && Date.now() < tokenExpiresAt - 60_000) {
    return cachedToken;
  }

  const credentials = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');

  const res = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Basic ${credentials}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: `grant_type=client_credentials&scope=${encodeURIComponent(SCOPE)}`,
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`eBay OAuth failed (${res.status}): ${body}`);
  }

  const data = await res.json();
  cachedToken = data.access_token;
  tokenExpiresAt = Date.now() + (data.expires_in * 1000);
  return cachedToken;
}

/**
 * Fetch image URLs for a single eBay item.
 * Returns an array of image URL strings (primary first, then additional).
 */
async function fetchItemImages(itemNumber, token) {
  // eBay Browse API expects the RESTful item ID format
  const itemId = `v1|${itemNumber}|0`;
  const url = `${BROWSE_URL}/${encodeURIComponent(itemId)}`;

  const res = await fetch(url, {
    headers: {
      'Authorization': `Bearer ${token}`,
      'X-EBAY-C-MARKETPLACE-ID': 'EBAY_US',
      'X-EBAY-C-ENDUSERCTX': 'affiliateCampaignId=<eBayCampaignId>,affiliateReferenceId=<referenceId>',
    },
  });

  if (res.status === 404) {
    return { images: [], error: 'not_found' };
  }

  if (res.status === 429) {
    return { images: [], error: 'rate_limited' };
  }

  if (!res.ok) {
    const body = await res.text();
    return { images: [], error: `http_${res.status}: ${body.slice(0, 200)}` };
  }

  const data = await res.json();
  const images = [];

  // Primary image
  if (data.image?.imageUrl) {
    images.push(toHighRes(data.image.imageUrl));
  }

  // Additional images
  if (Array.isArray(data.additionalImages)) {
    for (const img of data.additionalImages) {
      if (img.imageUrl) {
        images.push(toHighRes(img.imageUrl));
      }
    }
  }

  return { images, error: null };
}

/**
 * Upgrade eBay image URL to highest resolution (1600px).
 */
function toHighRes(url) {
  return url.replace(/\/s-l\d+\./, '/s-l1600.');
}

/**
 * Fetch images for all items with concurrency control and progress reporting.
 *
 * @param {Array} items - Array of {itemNumber, title, ...} objects
 * @param {string} clientId - eBay API client ID
 * @param {string} clientSecret - eBay API client secret
 * @param {object} options - { concurrency, onProgress }
 * @returns {Map<string, string[]>} Map of itemNumber -> image URLs
 */
export async function fetchAllImages(items, clientId, clientSecret, options = {}) {
  const { concurrency = 5, onProgress } = options;
  const limit = pLimit(concurrency);
  const token = await getToken(clientId, clientSecret);

  const results = new Map();
  const errors = [];
  let completed = 0;

  const tasks = items.map((item) =>
    limit(async () => {
      let result = await fetchItemImages(item.itemNumber, token);

      // Retry once on rate limit after a short delay
      if (result.error === 'rate_limited') {
        await sleep(2000);
        result = await fetchItemImages(item.itemNumber, token);
      }

      // Retry once on token expiry
      if (result.error?.startsWith('http_401')) {
        cachedToken = null;
        const newToken = await getToken(clientId, clientSecret);
        result = await fetchItemImages(item.itemNumber, newToken);
      }

      if (result.error) {
        errors.push({ itemNumber: item.itemNumber, title: item.title, error: result.error });
      }

      results.set(item.itemNumber, result.images);
      completed++;

      if (onProgress) {
        onProgress(completed, items.length, item.title);
      }

      // Small delay between requests to be polite
      await sleep(100);
    })
  );

  await Promise.all(tasks);

  return { results, errors };
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
