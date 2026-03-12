import { createReadStream } from 'node:fs';
import { parse } from 'csv-parse';

/**
 * Parse an eBay "All Active Listings" CSV export.
 * Returns an array of objects keyed by normalized column names.
 */
export async function parseEbayCsv(filePath) {
  const records = [];

  const parser = createReadStream(filePath, { encoding: 'utf-8' })
    .pipe(parse({
      columns: true,
      skip_empty_lines: true,
      trim: true,
      bom: true, // handle the UTF-8 BOM eBay includes
      relax_quotes: true,
      relax_column_count: true,
    }));

  for await (const record of parser) {
    const itemNumber = record['Item number']?.trim();
    if (!itemNumber || !/^\d{9,15}$/.test(itemNumber)) {
      continue; // skip rows without a valid eBay item ID
    }

    records.push({
      itemNumber,
      title: record['Title']?.trim() || '',
      variationDetails: record['Variation details']?.trim() || '',
      sku: record['Custom label (SKU)']?.trim() || '',
      quantity: parseInt(record['Available quantity'], 10) || 0,
      format: record['Format']?.trim() || '',
      currency: record['Currency']?.trim() || 'USD',
      price: parseFloat(record['Start price']) || 0,
      currentPrice: parseFloat(record['Current price']) || 0,
      soldQuantity: parseInt(record['Sold quantity'], 10) || 0,
      condition: record['Condition']?.trim() || '',
      categoryName: record['eBay category 1 name']?.trim() || '',
      categoryNumber: record['eBay category 1 number']?.trim() || '',
      startDate: record['Start date']?.trim() || '',
      endDate: record['End date']?.trim() || '',
      upc: record['P:UPC']?.trim() || '',
      ean: record['P:EAN']?.trim() || '',
      isbn: record['P:ISBN']?.trim() || '',
    });
  }

  return records;
}
