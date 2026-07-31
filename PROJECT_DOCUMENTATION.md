# Beauty Store - E-Commerce Website Documentation

> **Project:** miltone_3-ecommerce-website  
> **Framework:** Next.js 14.2.23 (App Router)  
> **Language:** TypeScript  
> **Styling:** Tailwind CSS  
> **State Management:** React Context + useReducer  
> **Animations:** AOS (Animate On Scroll)  
> **Carousel:** React Slick + Slick Carousel  
> **Icons:** React Icons  

---

## 📁 Project Structure

```
miletone3-ecommerce-website-main/
├── data/
│   └── data.ts                    # All product data arrays
├── public/                        # Static assets (images, SVGs)
├── src/
│   ├── app/                       # Next.js App Router pages
│   │   ├── page.tsx               # Home page
│   │   ├── layout.tsx             # Root layout
│   │   ├── globals.css            # Global styles
│   │   ├── bestseller/            # Best Seller listing page
│   │   ├── bestsellers/[id]/      # Best Seller product detail
│   │   ├── bestSellerPage/[id]/   # Best Seller page product detail
│   │   ├── cardslider/[id]/       # Card slider product detail
│   │   ├── cart/                  # Shopping cart page
│   │   ├── cartSlider/[id]/       # Cart slider product detail
│   │   ├── contact/               # Contact page
│   │   ├── eyes/                  # Eyes category listing
│   │   ├── eyePage/[id]/          # Eyes product detail
│   │   ├── face/                  # Face category listing
│   │   ├── facePage/[id]/         # Face product detail
│   │   ├── lips/                  # Lips category listing
│   │   ├── lipsPage/[id]/         # Lips product detail
│   │   ├── login/                 # Login page
│   │   ├── new/                   # New arrivals listing
│   │   ├── newPage/[id]/          # New arrivals product detail
│   │   ├── shopall/               # Shop All listing
│   │   ├── shopallpage/[id]/      # Shop All product detail
│   │   ├── signup/                # Sign Up page
│   │   └── trending/[id]/         # Trending product detail
│   ├── components/                # Reusable components
│   ├── context/
│   │   └── CartContext.tsx         # Cart state management
│   └── fonts/                     # Local fonts
├── package.json
├── tailwind.config.ts
├── tsconfig.json
├── next.config.mjs
└── postcss.config.mjs
```

---

## 🧭 Routes & Pages

### 1. Home Page `/`

| File | Description |
|------|-------------|
| `src/app/page.tsx` | Home page — initializes AOS animations, renders the `Hero` component |
| `src/app/layout.tsx` | Root layout — includes Header, ResponsiveNavbar, CartProvider, Footer |

**Homepage sections (rendered via `Hero` → `Hero.tsx`):**
1. **Banner** — Full-width promotional banner image
2. **Best Sellers** — "Must Have" section with product cards + "Shop Best Sellers" link
3. **Shop Lips** — "Most Vibrant Lips in Town" promotional section (black background, lipstick image, CTA button)
4. **Trending** — "Now Trending" section with trending product cards
5. **Discover More** — Additional discovery section
6. **Follow Us** — Instagram-style image grid

---

### 2. Best Seller `/bestseller`

| File | Description |
|------|-------------|
| `src/app/bestseller/page.tsx` | Best Seller category listing page with sidebar, banner, and product grid |

**Features:**
- Sidebar navigation ("Browse By" menu)
- Large hero banner image (lipstick)
- "6 Products" count display
- "Sort By: Recommended" dropdown
- Product grid via `BestSellerPage` component

---

### 3. Best Seller (Home) Product Detail `/bestsellers/[id]`

| File | Description |
|------|-------------|
| `src/app/bestsellers/[id]/page.tsx` | Product detail for items from homepage Best Seller section |

**Features:**
- Breadcrumb navigation (Home / Product Name)
- Prev/Next navigation
- Product image with description
- Star rating display
- SKU display
- Price display
- Quantity selector (number input)
- **Add to Cart** button
- **Wishlist** (heart icon)
- **Buy Now** button
- Accordion sections: PRODUCT INFO, Return & Refund Policy, Shipping Info
- Reviews section with star rating breakdown and sample review
- "You Might Also Like" slider via `CardSliders`
- 404 page with "Go to Shop" button for invalid products

---

### 4. Best Seller Page Product Detail `/bestSellerPage/[id]`

| File | Description |
|------|-------------|
| `src/app/bestSellerPage/[id]/page.tsx` | Product detail for items from Best Seller listing page |

*(Same feature set as `bestsellers/[id]`)*

---

### 5. Cart `/cart`

| File | Description |
|------|-------------|
| `src/app/cart/page.tsx` | Shopping cart page |

**Features:**
- **Empty state**: Empty cart message with illustration image
- **Item list**: Each item shows image, title, price, quantity controls (+/-), and delete button
- **Quantity controls**: Increase/decrease quantity via cart dispatch
- **Remove item**: Delete button per item
- **Price summary**: Subtotal, Tax (10%), Total calculation
- **Place Order**: Button with successful order confirmation popup
- **Order Details**: Shows ordered items after placement
- **Back to Shop**: Link to `/shopall`
- Mobile-responsive layout

---

### 6. Contact `/contact`

| File | Description |
|------|-------------|
| `src/app/contact/page.tsx` | Contact page with form and info |

**Features:**
- Contact info cards (Phone, Email, Address)
- Contact form with fields:
  - Name
  - Email Address
  - Phone Number
  - Preferred Contact Method (radio: Email / Phone)
  - Message textarea
- Submit button with hover effects
- AOS animations

---

### 7. Eyes `/eyes`

| File | Description |
|------|-------------|
| `src/app/eyes/page.tsx` | Eyes category listing page |

**Features:**
- Sidebar navigation
- Eyes category hero banner
- "6 Products" count / "Sort By" dropdown
- Product grid via `Eyes` component

---

### 8. Eyes Product Detail `/eyePage/[id]`

| File | Description |
|------|-------------|
| `src/app/eyePage/[id]/page.tsx` | Eyes product detail page |

*(Same feature set as bestseller product details)*

---

### 9. Face `/face`

| File | Description |
|------|-------------|
| `src/app/face/page.tsx` | Face category listing page |

**Features:**
- Sidebar navigation
- Face category hero banner
- "6 Products" count / "Sort By" dropdown
- Product grid via `Face` component

---

### 10. Face Product Detail `/facePage/[id]`

| File | Description |
|------|-------------|
| `src/app/facePage/[id]/page.tsx` | Face product detail page |

*(Same feature set as bestseller product details)*

---

### 11. Lips `/lips`

| File | Description |
|------|-------------|
| `src/app/lips/page.tsx` | Lips category listing page |

**Features:**
- Sidebar navigation
- Lips category hero banner
- "6 Products" count / "Sort By" dropdown
- Product grid via `Lips` component

---

### 12. Lips Product Detail `/lipsPage/[id]`

| File | Description |
|------|-------------|
| `src/app/lipsPage/[id]/page.tsx` | Lips product detail page |

*(Same feature set as bestseller product details)*

---

### 13. New Arrivals `/new`

| File | Description |
|------|-------------|
| `src/app/new/page.tsx` | New arrivals listing page |

**Features:**
- Sidebar navigation
- "New" category hero banner
- "6 Products" count / "Sort By" dropdown
- Product grid via `New` component

---

### 14. New Arrivals Product Detail `/newPage/[id]`

| File | Description |
|------|-------------|
| `src/app/newPage/[id]/page.tsx` | New arrivals product detail page |

*(Same feature set as bestseller product details)*

---

### 15. Shop All `/shopall`

| File | Description |
|------|-------------|
| `src/app/shopall/page.tsx` | All products listing page |

**Features:**
- Sidebar navigation
- "Shop All" hero banner
- "33 Products" count / "Sort By" dropdown
- Product grid via `ShopAll` component displaying all 33 products across categories

---

### 16. Shop All Product Detail `/shopallpage/[id]`

| File | Description |
|------|-------------|
| `src/app/shopallpage/[id]/page.tsx` | Any product's detail page (from Shop All) |

*(Same feature set as bestseller product details)*

---

### 17. Trending Product Detail `/trending/[id]`

| File | Description |
|------|-------------|
| `src/app/trending/[id]/page.tsx` | Trending product detail page |

*(Same feature set as bestseller product details, using `trendingData`)*

---

### 18. Card Slider Product Detail `/cardslider/[id]`

| File | Description |
|------|-------------|
| `src/app/cardslider/[id]/page.tsx` | Product detail via card slider (Shop All data) |

*(Same feature set, used by "You Might Also Like" carousel)*

---

### 19. Cart Slider Product Detail `/cartSlider/[id]`

| File | Description |
|------|-------------|
| `src/app/cartSlider/[id]/page.tsx` | Cart slider product detail (Shop All data) |

*(Same feature set, alternate slider detail route)*

---

### 20. Login `/login`

| File | Description |
|------|-------------|
| `src/app/login/page.tsx` | Login page |

**Features:**
- Email input field with icon
- Password input field with lock icon
- "Remember me" checkbox
- Login button
- "Forget password?" link
- OR divider with Google and Apple sign-up options

*(UI only — no backend authentication connected)*

---

### 21. Sign Up `/signup`

| File | Description |
|------|-------------|
| `src/app/signup/page.tsx` | Sign up page |

**Features:**
- Name input with user icon
- Email input with envelope icon
- Password input with lock icon
- "Remember me" checkbox
- Sign Up button
- "Already have an account? Login" link to `/login`
- OR divider with Google and Apple sign-up options

*(UI only — no backend authentication connected)*

---

## 🧩 Components

### Layout Components

| Component | File | Description |
|-----------|------|-------------|
| **Header** | `Header.tsx` | Top black bar — search input, promo text "15% sitewide!", social icons (Instagram, Facebook, YouTube, Twitter) |
| **Navbar** | `Navbar.tsx` | Main sticky nav — brand logo "Beauty Salon", nav links (Home, Best Seller, New, Shop All with dropdown → Face/Eyes/Lips, Contact), search toggle, cart icon with badge, wishlist icon with badge, profile link, mobile hamburger menu |
| **ResponsiveNavbar** | `ResponiveNavbar.tsx` | Wrapper managing Navbar + MobileNav toggle state |
| **MobileNav** | `MobileNav.tsx` | Full-screen mobile overlay nav with close button |
| **Footer** | `Footer.tsx` | 5-column footer — Brand, Shop links, Store info, Policy links, Customer Service, social icons, copyright |
| **MenuSidebar** | `MenuSidebar.tsx` | Left sidebar for category pages — Browse By links (All Products, Best Seller, Eyes, Face, Lips, New) |

### Homepage Section Components

| Component | File | Description |
|-----------|------|-------------|
| **Hero** | `Hero.tsx` | Assembles all homepage sections |
| **Banner** | `Banner.tsx` | Top promotional banner image |
| **HeroBestSeller** | `HeroBestSeller.tsx` | "Must Have / Best Sellers" section heading → renders BestSellerCard → "Shop Best Sellers" button |
| **HeroTrending** | `HeroTrending.tsx` | "Dont Miss Out / Now Trending" section heading → renders TrendingCards |
| **HeroShopLips** | `ShopLips.tsx` | "Hot & Spicy / Most Vibrant Lips in Town" promotional section with lipstick image |
| **DiscoverMore** | `DiscoverMore.tsx` | Additional discovery section |
| **FollowUs** | `FollowUs.tsx` | Instagram-style image grid section |
| **HeroBestSeller** renamed → Actually renders BestSellerCard | via component `BestSellerCard` |

### Product Display Components

| Component | File | Description |
|-----------|------|-------------|
| **BestSeller** | `BestSeller.tsx` | Best Seller section for listing pages |
| **BestSellerCard** | `BestSellerCard.tsx` | Displays 5 best seller products in card grid with images, titles, prices, ratings, "New" badges |
| **BestSellerPage** | `BestSellerPage.tsx` | Grid of 6 best seller products for the Best Seller listing page |
| **BestSallerPageCard** | `BestSallerPageCard.tsx` | Individual card for Best Seller page product items |
| **Trending** | `Trending.tsx` | Trending section for listing pages |
| **TrendingCards** | `TrendingCards.tsx` | Displays 5 trending products in card grid |
| **New** | `New.tsx` | New arrivals section for listing pages |
| **NewCards** | `NewCards.tsx` | Cards for new arrivals |
| **Eyes** | `Eyes.tsx` | Eyes category product grid (9 products) |
| **EyesCard** | `EyesCard.tsx` | Individual eye product card |
| **Face** | `Face.tsx` | Face category product grid (6 products) |
| **FaceCard** | `FaceCard.tsx` | Individual face product card |
| **Lips** | `Lips.tsx` | Lips category product grid (6 products) |
| **LipsCard** | `LipsCard.tsx` | Individual lip product card |
| **ShopAll** | `ShopAll.tsx` | All products grid (33 products across all categories) |
| **ShopAllCard** | `ShopAllCard.tsx` | Individual shop-all product card |
| **HomeCardSlider** | `HomeCardSlider.tsx` | Homepage card carousel |
| **HomeCardSlidersItems** | `HomeCardSlidersItems.tsx` | Homepage carousel items |
| **CardSlider** | `CardSlider.tsx` | Product card slider/carousel |
| **CardSliders** | `CardSliders.tsx` | "You Might Also Like" carousel used on product detail pages |
| **CartWrapper** | `CartWrapper.tsx` | Cart context wrapper component |

### Utility Components

| Component | File | Description |
|-----------|------|-------------|
| **NextArrow** | `NextArrow.tsx` | Custom next arrow for sliders |
| **PrevArrow** | `PrevArrow.tsx` | Custom previous arrow for sliders |
| **NewsLetter** | `NewsLetter.tsx` | Newsletter sign-up section in footer |
| **DiscoverMore** | `DiscoverMore.tsx` | Additional discovery section |
| **FollowUs** | `FollowUs.tsx` | Instagram-style image grid |

---

## 🛒 Data & Content

### Product Data Sets (`data/data.ts`)

| Dataset | Items | Description |
|---------|-------|-------------|
| `bestSellerData` | 5 | Homepage Best Sellers |
| `trendingData` | 5 | Homepage Trending products |
| `followData` | 24 | Instagram-style follow-us grid images |
| `bestSellerPageData` | 6 | Best Seller listing page products |
| `newData` | 6 | New Arrivals listing page products |
| `faceData` | 6 | Face category products |
| `eyesData` | 9 | Eyes category products |
| `lipsData` | 6 | Lips category products |
| `shopallData` | 33 | All products combined (across categories) |

Each product object contains:
- `id`, `image`, `title`, `price`, `ratingNum`, `reviews`
- Some have `img` (hover image), `latest`/`new` (badge text), optional `img`

---

## 🛍️ Cart System (`src/context/CartContext.tsx`)

- **State Management:** React Context + useReducer
- **Persistent Storage:** LocalStorage
- **Actions:**
  - `ADD_TO_CART` — Add item (increments quantity if already in cart)
  - `REMOVE_FROM_CART` — Remove item by ID
  - `INCREASE_QUANTITY` — Increment quantity
  - `DECREASE_QUANTITY` — Decrement quantity (min 1)
  - `CLEAR_CART` — Empty the cart

---

## 🎨 Design System

| Element | Detail |
|---------|--------|
| **Primary Color** | `#735555` (muted rose/brown) |
| **Secondary** | Black (`#000`) |
| **Text Colors** | White, Gray (`#4F4F4F`, `#5E5E5E`, `#333333`, `#575757`) |
| **Fonts** | Playfair Display (headings), Lato (body), Helvetica (auth forms) |
| **Layout** | Fixed top header, sticky nav, responsive grids |
| **Animations** | AOS — fade-right, fade-down, fade-up, flip-up with delays |
| **Icons** | React Icons (IoIosStar, GoHeart, FaMinus, FaPlus, etc.) |

---

## 🔗 Key Navigation Structure

```
Header (black promo bar)
  └── Search / Promo / Social Icons

Navbar (sticky)
  ├── Home       → /
  ├── Best Seller → /bestseller
  ├── New        → /new
  ├── Shop All   → /shopall
  │   ├── Face   → /face
  │   ├── Eyes   → /eyes
  │   └── Lips   → /lips
  ├── Contact    → /contact
  ├── Profile    → /signup
  ├── Cart       → /cart
  └── Wishlist   → /wishlist

Footer
  ├── Shop: All Products, New, Best Sellers, Lips, Eyes, Face
  ├── Our Store: Address, Hours, Contact info
  ├── Policy: Shipping & Returns, Store Policy, Blog, Payment Methods, FAQ
  └── Customer Service: Phone, Email, Social links
```

---

## ⚙️ Tech Stack Summary

| Technology | Version/Package |
|------------|----------------|
| Next.js | 14.2.23 |
| React | 18.2.0 |
| TypeScript | ^5 |
| Tailwind CSS | ^3.4.1 |
| AOS (Animate on Scroll) | ^2.3.4 |
| React Slick | ^0.30.3 |
| Slick Carousel | ^1.8.1 |
| React Icons | ^5.4.0 |

---

## 📝 Notes

- All product data is **hardcoded** in `data/data.ts` — no database or CMS integration
- **Cart** persists via localStorage but has no backend
- **Login/Sign Up** are UI-only with no authentication logic
- **All product detail pages** share the same template pattern — image, title, rating, price, quantity, Add to Cart, Buy Now, reviews, and "You Might Also Like" slider
- Site uses fixed positioning for headers which may cause layout overlap on smaller screens
- The project has **two bestseller detail routes** (`bestsellers/[id]` and `bestSellerPage/[id]`) that serve the same data but link from different sections
