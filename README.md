# Beauty Store — E-Commerce Website

> **Project:** `miletone_3-ecommerce-website`
> **Description:** A cosmetics e-commerce store built with Next.js (App Router) + TypeScript, featuring product browsing by category, a persistent shopping cart, wishlist, and full authentication backed by Supabase.

---

## ✨ Features

- **Homepage** with banner, Best Sellers, Trending, "Shop Lips" promo, Discover More, and Instagram-style Follow Us sections
- **Category listing pages** — Shop All, Best Seller, New Arrivals, Face, Eyes, Lips — with sidebar navigation, product grids, and sort dropdowns
- **Product detail page** (`/product/[id]`) — server-rendered from Supabase with image, rating, reviews, quantity selector, Add to Cart, Buy Now, wishlist toggle, and a "You Might Also Like" carousel
- **Shopping cart** — quantity controls, tax (10%) and total calculation, order placement confirmation
- **Wishlist** — heart-toggle products and view them on a dedicated page (requires login)
- **Authentication** — sign up, login, password reset, protected routes, session refresh via middleware
- **Guest → account cart merge** — guest cart (localStorage) merges into the user's Supabase cart on login
- **Responsive layout** — sticky navbar, mobile overlay nav, and mobile-friendly grids
- **Animations** — AOS (Animate On Scroll) throughout the UI

---

## 🛠️ Tech Stack

| Layer          | Technology                                   |
|----------------|----------------------------------------------|
| Framework      | [Next.js](https://nextjs.org) 14.2.23 (App Router) |
| Language       | TypeScript ^5                                |
| Styling        | Tailwind CSS ^3.4.1                          |
| Backend / DB   | Supabase (PostgreSQL) — `@supabase/ssr` + `@supabase/supabase-js` |
| State          | React Context + `useReducer`                 |
| Auth           | Supabase Auth (email/password)               |
| Animations     | AOS ^2.3.4                                   |
| Carousel       | React Slick ^0.30.3 + slick-carousel ^1.8.1  |
| Icons          | React Icons ^5.4.0                           |

---

## 📁 Project Structure

```
miletone3-ecommerce-website-main/
├── data/
│   └── data.ts                    # Hardcoded product arrays (still used by listing pages)
├── public/                        # Static assets (images, SVGs)
├── scripts/
│   ├── dry-run.ts                 # Analyze data/data.ts dedup without writing
│   ├── seed.ts                    # Migrate data/data.ts → Supabase
│   └── verify.ts                  # Check seed results
├── src/
│   ├── app/                       # Next.js App Router (routes & pages)
│   ├── components/                # Reusable UI components
│   ├── context/
│   │   ├── AuthContext.tsx        # Supabase auth state (user, login, signup, logout, reset)
│   │   └── CartContext.tsx        # Cart state + localStorage/Supabase sync
│   ├── lib/
│   │   ├── products.ts            # Typed server-side data-fetching functions
│   │   ├── supabase/              # Client / server / admin Supabase clients
│   │   └── useWishlist.ts         # Wishlist hook (Supabase-backed)
│   ├── middleware.ts              # Session refresh + protected-route guard
│   └── types/
│       └── database.ts            # Hand-written Supabase schema types
├── supabase/
│   └── migrations/                # SQL migrations (schema, cart_items, profile trigger)
├── .env.local.example             # Template for environment variables
├── next.config.mjs
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** 18+ and npm
- A **Supabase** project ([supabase.com](https://supabase.com)) — free tier is fine

### 1. Install dependencies

```bash
npm install
```

### 2. Set up environment variables

Copy the example file and fill in your Supabase credentials:

```bash
cp .env.local.example .env.local
```

```env
# Public (safe to expose in client-side code) — from Supabase → Settings → API
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here

# Secret (server-side only — never expose to the client)
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here
```

### 3. Set up the database

Run the migration files in `supabase/migrations/` against your Supabase project (e.g. via the SQL editor or `supabase db push`):

| File | Purpose |
|------|---------|
| `00001_initial_schema.sql` | Creates `categories`, `products`, `profiles`, `orders`, `order_items`, `reviews`, `wishlist` + profile auto-create trigger |
| `00002_cart_items.sql` | Creates `cart_items` table + RLS policies |
| `00003_profile_trigger.sql` | Standalone reference for the profile trigger (already included in 00001) |

### 4. Seed products (optional)

The site ships with hardcoded product data in `data/data.ts`. To populate Supabase for the database-backed product detail page:

```bash
# 1. Preview the deduplication/mapping without writing anything
npx tsx scripts/dry-run.ts

# 2. Insert products into Supabase (idempotent — upserts on slug)
npx tsx scripts/seed.ts

# 3. Verify the results
npx tsx scripts/verify.ts
```

### 5. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

---

## 📄 Pages & Routes

| Route | Description |
|-------|-------------|
| `/` | Homepage — hero banner, Best Sellers, Trending, Shop Lips promo, Discover More, Follow Us |
| `/shopall` | All products grid |
| `/bestseller` | Best Seller listing |
| `/new` | New Arrivals listing |
| `/face` · `/eyes` · `/lips` | Category listings |
| `/product/[id]` | Product detail — **fetched from Supabase** (server component) |
| `/cart` | Shopping cart with tax, totals, and order confirmation |
| `/wishlist` | Wishlist page (**protected**) |
| `/login` · `/signup` | Authentication pages (Supabase Auth) |
| `/auth/forgot-password` | Password reset request |
| `/auth/callback` | OAuth/email-link session exchange callback |
| `/account` | User account page (**protected**) |
| `/contact` | Contact form & store info |

---

## 🔐 Authentication & Authorization

- **`AuthContext`** (`src/context/AuthContext.tsx`) exposes `user`, `login`, `signup`, `logout`, and `resetPassword`, subscribing to Supabase auth state changes.
- **Signup** passes `full_name` via `options.data` — a database trigger copies it into `profiles`.
- **Protected routes** (`/account`, `/wishlist`) are guarded in `src/middleware.ts`; unauthenticated visitors are redirected to `/login?redirect=...`.
- **Sessions** are refreshed in middleware so server components can always read the current user.

---

## 🛒 Cart System

`CartContext` (`src/context/CartContext.tsx`) manages cart state with `useReducer`:

| Action | Behavior |
|--------|----------|
| `ADD_TO_CART` | Adds item (increments quantity if it already exists) |
| `REMOVE_FROM_CART` | Removes item by ID |
| `INCREASE_QUANTITY` / `DECREASE_QUANTITY` | Adjusts quantity (min 1) |
| `CLEAR_CART` | Empties the cart |

**Storage strategy:**
- **Guest** → cart persists to `localStorage`.
- **Logged in** → cart syncs to the Supabase `cart_items` table (upsert on `user_id + product_id`).
- **On login** → the guest cart and any database cart items are **merged** (quantities summed) and saved to Supabase.

---

## ❤️ Wishlist

`useWishlist` (`src/lib/useWishlist.ts`) is a client hook backed by the Supabase `wishlist` table:

- Requires login — toggling while signed out redirects to `/login`.
- Optimistically updates the UI and rolls back if the database write fails.

---

## 🗄️ Database Schema

The Supabase schema (see `supabase/migrations/` and `src/types/database.ts`):

- **`categories`** — `face`, `eyes`, `lips`
- **`products`** — title, slug, description, price, images, rating, review count, stock, and `is_new` / `is_bestseller` / `is_trending` flags
- **`profiles`** — extends `auth.users`, auto-created on signup
- **`orders` / `order_items`** — order + line items (typed, not yet wired to UI)
- **`reviews`** — product reviews (typed, not yet wired to UI)
- **`wishlist`** — user ↔ product favorites
- **`cart_items`** — user ↔ product quantity, with RLS restricting rows to the owning user

---

## 🧰 Scripts

| Command | Purpose |
|---------|---------|
| `npm run dev` | Start the Next.js dev server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npx tsx scripts/dry-run.ts` | Preview how `data/data.ts` maps to the DB schema |
| `npx tsx scripts/seed.ts` | Seed products into Supabase (idempotent upsert on slug) |
| `npx tsx scripts/verify.ts` | Report seed results and data quality |

---

## 🎨 Design System

| Element | Detail |
|---------|--------|
| **Primary color** | `#735555` (muted rose/brown) |
| **Secondary** | Black (`#000`) |
| **Text colors** | White, grays (`#4F4F4F`, `#5E5E5E`, `#333333`, `#575757`) |
| **Fonts** | Playfair Display (headings), Lato (body), Helvetica (auth forms) |
| **Layout** | Fixed top promo bar, sticky navbar, responsive grids |
| **Animations** | AOS — fade-right / fade-down / fade-up / flip-up with delays |
| **Icons** | React Icons (`IoIosStar`, `GoHeart`, `FaPlus`, `FaMinus`, …) |

---

## 📝 Notes & Known Limitations

- **Listing pages** (Shop All, Best Seller, New, Face, Eyes, Lips) still render from the **hardcoded arrays in `data/data.ts`**. Only the **product detail** route (`/product/[id]`) reads from Supabase. The `src/lib/products.ts` helpers are ready to power the listing pages from the database.
- Login/Sign Up are fully functional with Supabase Auth.
- `orders` / `order_items` / `reviews` tables exist in the schema but are not yet connected to the UI.
- Product images are served from `/public` static files referenced by the data arrays / seeded rows.
- The header uses fixed positioning, which may cause slight layout overlap on small screens.
