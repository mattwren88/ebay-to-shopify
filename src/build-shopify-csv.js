import { writeFile } from 'node:fs/promises';
import { stringify } from 'csv-stringify/sync';
import { mapToShopifyRows, SHOPIFY_COLUMNS } from './column-map.js';

/**
 * Build a Shopify-compatible CSV from eBay items + fetched image URLs.
 *
 * @param {Array} items - Parsed eBay items
 * @param {Map<string, string[]>} imageMap - Map of itemNumber -> image URLs
 * @param {string} outputPath - Where to write the CSV
 * @returns {{ totalProducts: number, totalImages: number, noImageCount: number }}
 */
export async function buildShopifyCsv(items, imageMap, outputPath) {
  const allRows = [];
  let totalImages = 0;
  let noImageCount = 0;

  for (const item of items) {
    const imageUrls = imageMap.get(item.itemNumber) || [];
    const rows = mapToShopifyRows(item, imageUrls);
    allRows.push(...rows);

    totalImages += imageUrls.length;
    if (imageUrls.length === 0) noImageCount++;
  }

  const csvContent = stringify(allRows, {
    header: true,
    columns: SHOPIFY_COLUMNS,
    quoted: true,
    quoted_empty: false,
  });

  await writeFile(outputPath, csvContent, 'utf-8');

  return {
    totalProducts: items.length,
    totalImages,
    noImageCount,
    totalRows: allRows.length,
  };
}
