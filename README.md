# Mahirash fragrance store

Responsive React/Vite storefront for Mahirash, with an Express/MongoDB API for accounts, products, orders, wishlists, and admin operations.

The demo catalog uses locally stored perfume photos in `public/images/products/`. The homepage banner is `public/images/mahirash-hero-banner.png`, and the brand logo is `public/images/mahirash-logo.png`.

## Run locally

1. Install Node.js 20+ and MongoDB Community or use a MongoDB Atlas database.
2. Install dependencies with `npm install`.
3. Copy `.env.example` to `.env`. Set a MongoDB connection string and a long, unique `JWT_SECRET`.
4. Run `npm run seed` to add the eight example fragrances to MongoDB.
5. Start the storefront and API with `npm run dev`. The web app is at `http://localhost:5173`, and the API health check is at `http://localhost:5000/api/health`.

The storefront catalog and cart remain usable as a clearly labelled local preview without MongoDB. Preview checkouts do not create or charge real orders. Live catalog, account, address, wishlist, order, and admin operations require a running database and configured JWT secret.

## Admin access

Register a normal account, then promote that account directly in your trusted MongoDB shell:

```javascript
db.users.updateOne({ email: "admin@example.com" }, { $set: { role: "admin" } })
```

The API enforces the administrator role for every `/api/admin` endpoint; hiding the admin page in the browser is not the security boundary.

## Optional integrations

- **Product images:** configure `AWS_REGION`, `S3_ORIGINAL_BUCKET`, and `S3_OPTIMIZED_BUCKET`. The API uploads private originals to S3 using the AWS SDK default credential provider chain (for example, an attached IAM role); do not put AWS credentials in the frontend or commit them. Admin uploads are restricted to JPEG, PNG, WebP, GIF, and AVIF images up to 8 MB.
- **CloudFront image delivery:** set `VITE_CLOUDFRONT_URL` to the CloudFront distribution's base URL when available. New product records store S3 object keys, not S3 URLs. The frontend prepends this base URL to object keys; CloudFront should serve the corresponding optimized object using the same key. Existing absolute image URLs continue to render as before. If no CloudFront URL is configured, S3 object keys are not directly displayed because the original bucket is private.
- **Password reset email:** configure `RESEND_API_KEY` and a verified `EMAIL_FROM`. Reset links are single-use and expire after 30 minutes.

`npm run build` creates the production frontend in `dist/`. `npm run server:start` starts the API without the Vite development server.
For a separately hosted API, set `VITE_API_URL` to its `/api` base URL when building the frontend.
