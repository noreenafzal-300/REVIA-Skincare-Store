# REVIA Skincare

An online skincare shop with a product catalogue, shopping bag, Cash on Delivery checkout and a protected admin area for orders.

**Live website:** https://revia-skincare-store.vercel.app

> This is a portfolio project. REVIA is not a real shop, and orders are not delivered.

![REVIA homepage](docs/screenshots/home.webp)

## Features

**Shop**

- Products and prices loaded from a Supabase database
- Shopping bag that opens from every shop page and is saved in the browser
- Product pages with quantity choice, benefits, how to use and related products
- Checkout with checked form fields and a Pakistan (+92) phone field
- 5% sales tax added to product prices at checkout
- Delivery costs PKR 200, and is free on orders from PKR 5,000
- Order confirmation with order number, date and time
- Contact, Delivery, Returns, Privacy and 404 pages
- Works on phones, tablets and computers

**Admin**

- Sign-in with Supabase Auth, limited to one administrator email
- Dashboard with total earnings, total tax, open orders, returns and best sellers
- Order book with search, status tabs, dates, packing slips and Excel (CSV) export
- Email alert for each new order, sent with [Resend](https://resend.com)
- Order status: pending, confirmed, packed, shipped, delivered, returned or cancelled

**Security**

- Prices and totals are calculated on the server, never taken from the browser
- Orders are checked on the server and limited to 3 per phone number per hour
- Row Level Security on every table, so visitors can only read products
- Security headers against framing and file type guessing

## Screenshots

| Product page | Checkout |
| --- | --- |
| ![Product page](docs/screenshots/product.webp) | ![Checkout](docs/screenshots/checkout.webp) |

<img src="docs/screenshots/phone.webp" alt="REVIA on a phone" width="280">

## Built with

- [Next.js 16](https://nextjs.org) (App Router) and React 19
- TypeScript
- Tailwind CSS 4
- [Supabase](https://supabase.com) for the database and sign-in
- [Radix UI](https://www.radix-ui.com), with panels based on [shadcn/ui](https://ui.shadcn.com)
- [Lucide](https://lucide.dev) icons
- [Vercel](https://vercel.com) for hosting

## Run it on your computer

You need [Node.js](https://nodejs.org) 20.9 or newer and a Supabase project.

1. Download this repository, open its folder in a terminal and install the packages:

   ```bash
   npm install
   ```

2. Create a file named `.env.local` in the main folder:

   ```
   NEXT_PUBLIC_SUPABASE_URL=your-project-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
   ADMIN_EMAIL=your-admin-email
   RESEND_API_KEY=your-resend-key
   ```

   Never publish this file. The service role key gives full access to the database.

3. Start the website:

   ```bash
   npm run dev
   ```

4. Open http://localhost:3000. The admin area is at http://localhost:3000/admin.

On Windows, if PowerShell blocks `npm`, use `npm.cmd` instead.

## Database

The website uses three Supabase tables:

| Table | Main columns |
| --- | --- |
| `products` | `id`, `name`, `description`, `price`, `image_url`, `category` |
| `orders` | `id`, `customer_name`, `first_name`, `last_name`, `phone`, `email`, `country`, `city`, `postal_code`, `address`, `billing_address`, `billing_same_as_shipping`, `payment_method`, `status`, `tax_amount`, `delivery_fee`, `total_amount`, `created_at` |
| `order_items` | `order_id`, `product_id`, `product_name`, `quantity`, `unit_price` |

- Turn on Row Level Security for all three tables, and allow public reading of `products` only.
- The `service_role` needs to read, add and delete orders, and to update `orders.status`.
- Create the administrator in Supabase Auth with the same email as `ADMIN_EMAIL`.

## Project structure

```
app/           Pages and API routes
  admin/       Sign-in, dashboard and orders
  api/         Order and admin order endpoints
  products/    Product pages
components/    Header, footer, bag, banner and other parts
  ui/          Shared building blocks
lib/           Bag, delivery, product and shop settings
public/images/ Logo, banners and product photos
proxy.ts       Protects the admin area
```

## Settings

| To change | Open |
| --- | --- |
| Contact details and social links | `lib/site-info.ts` |
| Delivery cost and free delivery limit | `lib/delivery.ts` |
| Sales tax rate | `lib/tax.ts` |
| Product benefits and how to use | `lib/product-details.ts` |
| Colours and fonts | top of `app/globals.css` |
