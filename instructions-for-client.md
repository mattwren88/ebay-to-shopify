Subject: eBay to Shopify Image Migration — What I Need From You

Hey!

I built a tool that will pull all your product photos from eBay and package them into a CSV that Shopify can import. Here's what I need from you, and then what you'll do on your end once I send the file back.


WHAT I NEED FROM YOU
--------------------

1. Your eBay export CSV (the file you already have — the one named something like "eBay-all-active-listings-report-2026-03-12-xxxxx.csv")

2. An eBay Developer API key (free, takes about 5 minutes):

   a. Go to https://developer.ebay.com
   b. Click "Join" or "Register"
   c. Sign in with the same eBay account you use for your store
   d. Once logged in, go to My Account > Application Keys
      (or go directly to https://developer.ebay.com/my/keys)
   e. Under "Production", click "Create a keyset"
   f. If it asks about application type, select "Buy APIs"
   g. You'll see two values — copy both and send them to me:
      - App ID (Client ID) — looks like "YourName-MyApp-PRD-abc123def-456789"
      - Cert ID (Client Secret) — looks like "PRD-abc123def-4567-8901-abcd-ef1234567890"

Send me those two keys and the CSV, and I'll take care of the rest.


WHAT I'LL SEND BACK
--------------------

A single CSV file called something like "shopify-import-2026-03-12.csv" that has all your product data AND image URLs ready for Shopify.


HOW TO IMPORT INTO SHOPIFY
---------------------------

Once you get the file back from me:

1. Log into your Shopify Admin
2. Go to Products, then click Import (top right corner)
3. Click "Add file" and select the CSV I sent you
4. If you already imported product data without images, check the box that says "Overwrite any current products that have the same handle"
5. Click "Upload and continue"
6. Review the preview, then click "Import products"
7. Shopify will automatically download all the photos from eBay — this may take a few minutes since you have around 591 products

That's it! Once the import finishes, all your products should have their photos.

Let me know if you have any questions or run into anything.
