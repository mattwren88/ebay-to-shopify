/**
 * Convert an eBay item + image URLs into Shopify CSV row(s).
 * Returns an array: the first element is the full product row,
 * subsequent elements are image-only rows.
 */
export function mapToShopifyRows(item, imageUrls) {
  const handle = slugify(item.title, item.itemNumber);

  // Build the product description from available data
  const bodyHtml = buildDescription(item);

  // Tags from condition + category
  const tags = [];
  if (item.condition) tags.push(item.condition);
  if (item.categoryName) tags.push(item.categoryName);

  // Barcode: use UPC, EAN, or ISBN if available
  const barcode = item.upc || item.ean || item.isbn || '';

  // First row: full product data + first image
  const mainRow = {
    'Handle': handle,
    'Title': item.title,
    'Body (HTML)': bodyHtml,
    'Vendor': '',
    'Product Category': '',
    'Type': item.categoryName,
    'Tags': tags.join(', '),
    'Published': 'TRUE',
    'Option1 Name': 'Title',
    'Option1 Value': 'Default Title',
    'Option2 Name': '',
    'Option2 Value': '',
    'Option3 Name': '',
    'Option3 Value': '',
    'Variant SKU': item.itemNumber,
    'Variant Grams': '0',
    'Variant Inventory Tracker': 'shopify',
    'Variant Inventory Qty': String(item.quantity),
    'Variant Inventory Policy': 'deny',
    'Variant Fulfillment Service': 'manual',
    'Variant Price': item.currentPrice.toFixed(2),
    'Variant Compare At Price': '',
    'Variant Requires Shipping': 'TRUE',
    'Variant Taxable': 'TRUE',
    'Variant Barcode': barcode,
    'Image Src': imageUrls[0] || '',
    'Image Position': imageUrls.length > 0 ? '1' : '',
    'Image Alt Text': item.title,
    'Gift Card': 'FALSE',
    'SEO Title': '',
    'SEO Description': '',
    'Variant Image': '',
    'Variant Weight Unit': 'lb',
    'Variant Tax Code': '',
    'Cost per item': '',
    'Status': 'active',
  };

  const rows = [mainRow];

  // Additional image rows (position 2, 3, 4, ...)
  for (let i = 1; i < imageUrls.length; i++) {
    rows.push({
      ...emptyRow(),
      'Handle': handle,
      'Image Src': imageUrls[i],
      'Image Position': String(i + 1),
      'Image Alt Text': `${item.title} - Image ${i + 1}`,
    });
  }

  return rows;
}

/**
 * Generate a URL-safe handle from a title.
 * Appends last 4 digits of item number for uniqueness.
 */
function slugify(title, itemNumber) {
  const slug = title
    .toLowerCase()
    .replace(/['']/g, '')           // remove smart quotes
    .replace(/[^a-z0-9]+/g, '-')   // non-alphanumeric → hyphen
    .replace(/^-+|-+$/g, '')       // trim leading/trailing hyphens
    .slice(0, 100);                // keep it reasonable

  const suffix = itemNumber.slice(-4);
  return `${slug}-${suffix}`;
}

/**
 * Build a simple HTML description from eBay item data.
 */
function buildDescription(item) {
  const parts = [];
  if (item.condition) parts.push(`<p><strong>Condition:</strong> ${item.condition}</p>`);
  if (item.variationDetails) parts.push(`<p><strong>Details:</strong> ${item.variationDetails}</p>`);
  parts.push(`<p><strong>eBay Item #:</strong> ${item.itemNumber}</p>`);
  return parts.join('\n');
}

/**
 * Return an empty Shopify row (all columns blank).
 */
function emptyRow() {
  return {
    'Handle': '',
    'Title': '',
    'Body (HTML)': '',
    'Vendor': '',
    'Product Category': '',
    'Type': '',
    'Tags': '',
    'Published': '',
    'Option1 Name': '',
    'Option1 Value': '',
    'Option2 Name': '',
    'Option2 Value': '',
    'Option3 Name': '',
    'Option3 Value': '',
    'Variant SKU': '',
    'Variant Grams': '',
    'Variant Inventory Tracker': '',
    'Variant Inventory Qty': '',
    'Variant Inventory Policy': '',
    'Variant Fulfillment Service': '',
    'Variant Price': '',
    'Variant Compare At Price': '',
    'Variant Requires Shipping': '',
    'Variant Taxable': '',
    'Variant Barcode': '',
    'Image Src': '',
    'Image Position': '',
    'Image Alt Text': '',
    'Gift Card': '',
    'SEO Title': '',
    'SEO Description': '',
    'Variant Image': '',
    'Variant Weight Unit': '',
    'Variant Tax Code': '',
    'Cost per item': '',
    'Status': '',
  };
}

/** All Shopify CSV column headers in order */
export const SHOPIFY_COLUMNS = [
  'Handle', 'Title', 'Body (HTML)', 'Vendor', 'Product Category', 'Type',
  'Tags', 'Published', 'Option1 Name', 'Option1 Value', 'Option2 Name',
  'Option2 Value', 'Option3 Name', 'Option3 Value', 'Variant SKU',
  'Variant Grams', 'Variant Inventory Tracker', 'Variant Inventory Qty',
  'Variant Inventory Policy', 'Variant Fulfillment Service', 'Variant Price',
  'Variant Compare At Price', 'Variant Requires Shipping', 'Variant Taxable',
  'Variant Barcode', 'Image Src', 'Image Position', 'Image Alt Text',
  'Gift Card', 'SEO Title', 'SEO Description', 'Variant Image',
  'Variant Weight Unit', 'Variant Tax Code', 'Cost per item', 'Status',
];
