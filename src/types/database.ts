// ============================================================
// Database Type Definitions — matching Supabase schema
// Hand-written to match supabase/migrations/00001_initial_schema.sql
// ============================================================

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type OrderStatus = "pending" | "processing" | "shipped" | "delivered" | "cancelled";

// --- Row Types ---

export interface CategoryRow {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  created_at: string;
}

export interface ProductRow {
  id: number;
  title: string;
  slug: string;
  description: string;
  price: number;
  category_id: number | null;
  image_url: string;
  hover_image_url: string;
  rating: number;
  review_count: number;
  stock_quantity: number;
  is_new: boolean;
  is_bestseller: boolean;
  is_trending: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProfileRow {
  id: string;
  full_name: string;
  avatar_url: string;
  created_at: string;
}

export interface OrderRow {
  id: number;
  user_id: string;
  status: OrderStatus;
  subtotal: number;
  tax: number;
  total: number;
  created_at: string;
}

export interface OrderItemRow {
  id: number;
  order_id: number;
  product_id: number;
  quantity: number;
  price_at_purchase: number;
}

export interface ReviewRow {
  id: number;
  product_id: number;
  user_id: string;
  rating: number;
  comment: string;
  created_at: string;
}

export interface WishlistRow {
  user_id: string;
  product_id: number;
  created_at: string;
}

// --- Insert Types ---

export type ProductInsert = Omit<ProductRow, "id" | "created_at" | "updated_at">;
export type CategoryInsert = Omit<CategoryRow, "id" | "created_at">;
export type ReviewInsert = Omit<ReviewRow, "id" | "created_at">;
export type OrderInsert = Omit<OrderRow, "id" | "created_at">;
export type OrderItemInsert = Omit<OrderItemRow, "id">;

export interface CartItemRow {
  id: number;
  user_id: string;
  product_id: number;
  quantity: number;
  created_at: string;
  updated_at: string;
}

export type CartItemInsert = Omit<CartItemRow, "id" | "created_at" | "updated_at">;

// --- Extended types (with joins) ---

export interface ProductWithCategory extends ProductRow {
  categories: CategoryRow | null;
}

export interface ReviewWithProfile extends ReviewRow {
  profiles: Pick<ProfileRow, "full_name" | "avatar_url"> | null;
}

// --- Database type map for Supabase client ---

export interface Database {
  public: {
    Tables: {
      categories: {
        Row: CategoryRow;
        Insert: CategoryInsert;
        Update: Partial<CategoryInsert>;
      };
      products: {
        Row: ProductRow;
        Insert: ProductInsert;
        Update: Partial<ProductInsert>;
      };
      profiles: {
        Row: ProfileRow;
        Insert: Omit<ProfileRow, "created_at">;
        Update: Partial<Omit<ProfileRow, "id" | "created_at">>;
      };
      orders: {
        Row: OrderRow;
        Insert: OrderInsert;
        Update: Partial<OrderInsert>;
      };
      order_items: {
        Row: OrderItemRow;
        Insert: OrderItemInsert;
        Update: Partial<OrderItemInsert>;
      };
      reviews: {
        Row: ReviewRow;
        Insert: ReviewInsert;
        Update: Partial<ReviewInsert>;
      };
      wishlist: {
        Row: WishlistRow;
        Insert: Omit<WishlistRow, "created_at">;
        Update: Partial<Omit<WishlistRow, "created_at">>;
      };
      cart_items: {
        Row: CartItemRow;
        Insert: CartItemInsert;
        Update: Partial<CartItemInsert>;
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      order_status: OrderStatus;
    };
  };
}
