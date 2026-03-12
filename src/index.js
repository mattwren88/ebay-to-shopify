import { resolve, basename } from 'node:path';
import { existsSync, mkdirSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import 'dotenv/config';

import { parseEbayCsv } from './parse-ebay-csv.js';
import { fetchAllImages } from './fetch-images.js';
import { buildShopifyCsv } from './build-shopify-csv.js';

const EBAY_CLIENT_ID = process.env.EBAY_CLIENT_ID;
const EBAY_CLIENT_SECRET = process.env.EBAY_CLIENT_SECRET;

async function main() {
  const inputPath = process.argv[2];
  const testMode = process.argv.includes('--test');

  if (!inputPath) {
    console.error('Usage: node src/index.js <ebay-csv-file> [--test]');
    console.error('  --test  Only process the first 5 items (for testing)');
    process.exit(1);
  }

  if (!EBAY_CLIENT_ID || !EBAY_CLIENT_SECRET) {
    console.error('Missing eBay API credentials.');
    console.error('Copy .env.example to .env and fill in your credentials.');
    console.error('Get them at: https://developer.ebay.com/my/keys');
    process.exit(1);
  }

  const csvPath = resolve(inputPath);
  if (!existsSync(csvPath)) {
    console.error(`File not found: ${csvPath}`);
    process.exit(1);
  }

  // Step 1: Parse eBay CSV
  console.log(`\nParsing eBay CSV: ${basename(csvPath)}`);
  let items = await parseEbayCsv(csvPath);
  console.log(`  Found ${items.length} products`);

  if (testMode) {
    items = items.slice(0, 5);
    console.log(`  TEST MODE: processing first ${items.length} items only`);
  }

  // Step 2: Fetch images from eBay API
  console.log(`\nFetching images from eBay API...`);
  const startTime = Date.now();

  const { results: imageMap, errors } = await fetchAllImages(
    items,
    EBAY_CLIENT_ID,
    EBAY_CLIENT_SECRET,
    {
      concurrency: 5,
      onProgress(done, total, title) {
        const pct = Math.round((done / total) * 100);
        const shortTitle = title.length > 50 ? title.slice(0, 47) + '...' : title;
        process.stdout.write(`\r  [${pct}%] ${done}/${total} — ${shortTitle}${''.padEnd(20)}`);
      },
    }
  );

  const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
  console.log(`\n  Done in ${elapsed}s`);

  // Step 3: Build Shopify CSV
  const outputDir = resolve('output');
  if (!existsSync(outputDir)) mkdirSync(outputDir, { recursive: true });

  const timestamp = new Date().toISOString().slice(0, 10);
  const outputPath = resolve(outputDir, `shopify-import-${timestamp}.csv`);

  console.log(`\nBuilding Shopify CSV...`);
  const stats = await buildShopifyCsv(items, imageMap, outputPath);

  // Step 4: Write error log if any
  if (errors.length > 0) {
    const errorLogPath = resolve(outputDir, `errors-${timestamp}.log`);
    const errorContent = errors
      .map((e) => `${e.itemNumber}\t${e.error}\t${e.title}`)
      .join('\n');
    await writeFile(errorLogPath, errorContent, 'utf-8');
    console.log(`\n  Errors logged to: ${errorLogPath}`);
  }

  // Step 5: Summary
  console.log(`\n${'='.repeat(50)}`);
  console.log(`  SUMMARY`);
  console.log(`${'='.repeat(50)}`);
  console.log(`  Products processed:  ${stats.totalProducts}`);
  console.log(`  Total images found:  ${stats.totalImages}`);
  console.log(`  Products w/o images: ${stats.noImageCount}`);
  console.log(`  Total CSV rows:      ${stats.totalRows}`);
  console.log(`  Errors/skipped:      ${errors.length}`);
  console.log(`  Output file:         ${outputPath}`);
  console.log(`${'='.repeat(50)}\n`);
}

main().catch((err) => {
  console.error('\nFatal error:', err.message);
  process.exit(1);
});
