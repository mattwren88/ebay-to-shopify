# eBay-to-Shopify Image Migration Tool

Fetches product images from active eBay listings and generates a Shopify-compatible import CSV with image URLs included.

## Setup

### 1. Get eBay API Keys (free)

1. Go to [developer.ebay.com](https://developer.ebay.com) and create an account
2. Go to **My Account → Application Keys**
3. Create a **Production** keyset
4. Note your **App ID (Client ID)** and **Cert ID (Client Secret)**

### 2. Configure

```bash
cp .env.example .env
```

Edit `.env` and paste in your credentials:
```
EBAY_CLIENT_ID=your_client_id_here
EBAY_CLIENT_SECRET=your_client_secret_here
```

### 3. Install

```bash
npm install
```

## Usage

### Test run (first 5 items)
```bash
node src/index.js path/to/ebay-export.csv --test
```

### Full run
```bash
node src/index.js path/to/ebay-export.csv
```

The output CSV will be saved to `output/shopify-import-YYYY-MM-DD.csv`.

## How It Works

1. **Parses** the eBay "All Active Listings" CSV export
2. **Fetches** all product images via the eBay Browse API (5 concurrent requests)
3. **Maps** eBay fields to Shopify's CSV format (title, price, quantity, condition, category)
4. **Outputs** a Shopify-compatible CSV where multiple images per product use additional rows

## Shopify Import

1. In Shopify Admin, go to **Products → Import**
2. Upload the generated CSV
3. Shopify will download and re-host all images automatically

## Troubleshooting

- **"Missing eBay API credentials"** → Make sure `.env` exists with valid keys
- **Errors logged** → Check `output/errors-YYYY-MM-DD.log` for skipped items
- **Rate limited** → The tool auto-retries once; if persistent, reduce concurrency in `fetch-images.js`
