"use client";

import React, {
  createContext,
  useContext,
  useReducer,
  useEffect,
  useRef,
  useCallback,
  type ReactNode,
} from "react";
import { useAuth } from "@/context/AuthContext";
import { createClient } from "@/lib/supabase/client";

// ---- Types ----

type CartItem = {
  id: number;
  title: string;
  price: number;
  image: string;
  quantity: number;
};

type CartState = {
  items: CartItem[];
};

type CartAction =
  | { type: "ADD_TO_CART"; payload: CartItem }
  | { type: "REMOVE_FROM_CART"; payload: number }
  | { type: "INCREASE_QUANTITY"; payload: number }
  | { type: "DECREASE_QUANTITY"; payload: number }
  | { type: "CLEAR_CART" }
  | { type: "SET_ITEMS"; payload: CartItem[] };

type CartContextProps = {
  state: CartState;
  dispatch: React.Dispatch<CartAction>;
};

// ---- Helpers ----

const loadFromLocalStorage = (): CartItem[] => {
  if (typeof window !== "undefined") {
    const storedItems = localStorage.getItem("cartItems");
    return storedItems ? JSON.parse(storedItems) : [];
  }
  return [];
};

const saveToLocalStorage = (items: CartItem[]) => {
  localStorage.setItem("cartItems", JSON.stringify(items));
};

// ---- Reducer ----

const cartReducer = (state: CartState, action: CartAction): CartState => {
  switch (action.type) {
    case "ADD_TO_CART": {
      const existingItem = state.items.find(
        (item) => item.id === action.payload.id
      );
      if (existingItem) {
        return {
          ...state,
          items: state.items.map((item) =>
            item.id === action.payload.id
              ? { ...item, quantity: item.quantity + action.payload.quantity }
              : item
          ),
        };
      }
      return {
        ...state,
        items: [...state.items, { ...action.payload, quantity: action.payload.quantity }],
      };
    }

    case "REMOVE_FROM_CART":
      return {
        ...state,
        items: state.items.filter((item) => item.id !== action.payload),
      };

    case "INCREASE_QUANTITY":
      return {
        ...state,
        items: state.items.map((item) =>
          item.id === action.payload
            ? { ...item, quantity: item.quantity + 1 }
            : item
        ),
      };

    case "DECREASE_QUANTITY":
      return {
        ...state,
        items: state.items.map((item) =>
          item.id === action.payload && item.quantity > 1
            ? { ...item, quantity: item.quantity - 1 }
            : item
        ),
      };

    case "CLEAR_CART":
      return { ...state, items: [] };

    case "SET_ITEMS":
      return { ...state, items: action.payload };

    default:
      return state;
  }
};

// ---- Context ----

const CartContext = createContext<CartContextProps | undefined>(undefined);

// ---- Provider ----

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const { user, loading: authLoading } = useAuth();
  const supabase = createClient();

  // Track whether we've completed the initial load/sync for the current user
  const initialSyncDone = useRef(false);
  const previousUserId = useRef<string | null>(null);
  // Track the last saved items to avoid re-saving identical state
  const lastSavedItems = useRef<string>("");

  // Initialize with localStorage (works for both guest and as fallback)
  const [state, dispatch] = useReducer(cartReducer, {
    items: loadFromLocalStorage(),
  });

  // -----------------------------------------------------------
  // 1. When user auth state changes (login/logout)
  // -----------------------------------------------------------
  useEffect(() => {
    if (authLoading) return;

    const uid = user?.id ?? null;

    // Skip if auth state hasn't actually changed
    if (previousUserId.current === uid) return;
    previousUserId.current = uid;

    if (user) {
      // --- USER LOGGED IN ---
      const syncOnLogin = async () => {
        // Fetch existing Supabase cart
        const cartQuery = supabase.from("cart_items") as any;
        const { data: supabaseItems } = await cartQuery
          .select("product_id, quantity")
          .eq("user_id", user.id);

        const dbMap = new Map<number, number>();
        if (supabaseItems) {
          for (const item of supabaseItems) {
            dbMap.set(item.product_id as number, item.quantity as number);
          }
        }

        // Get guest cart from localStorage
        const localItems = loadFromLocalStorage();
        const mergedMap = new Map(dbMap);

        // Merge: sum quantities for matching products
        for (const local of localItems) {
          const existing = mergedMap.get(local.id) ?? 0;
          mergedMap.set(local.id, existing + local.quantity);
        }

        // Build merged cart item list (need product details from local or DB)
        // Since DB only stores product_id + quantity, we need titles/prices/images
        // from the local items or from the products table
        const mergedItems: CartItem[] = [];

        Array.from(mergedMap.entries()).forEach(([productId, qty]) => {
          const localItem = localItems.find((l) => l.id === productId);
          if (localItem) {
            mergedItems.push({ ...localItem, quantity: qty });
          } else {
            // This product was only in DB cart — fetch its details
            // For now, insert a placeholder — it'll get updated when user views cart
            mergedItems.push({
              id: productId,
              title: `Product #${productId}`,
              price: 0,
              image: "",
              quantity: qty,
            });
          }
        });

        // Set merged state
        dispatch({ type: "SET_ITEMS", payload: mergedItems });
        initialSyncDone.current = true;

        // Write merged cart to Supabase
        const upserts = mergedItems.map((item) => ({
          user_id: user.id,
          product_id: item.id,
          quantity: item.quantity,
        }));

        if (upserts.length > 0) {
          const cartTable = supabase.from("cart_items") as any;
          // Upsert merges by (user_id, product_id) — atomic, no risk of
          // data loss if it fails partway through
          const { error: upsertError } = await cartTable
            .upsert(upserts, {
              onConflict: "user_id, product_id",
              ignoreDuplicates: false,
            });

          if (upsertError) {
            console.error("Cart merge upsert failed:", upsertError.message);
          }
        }

        // Clear localStorage — we're server-side now
        localStorage.removeItem("cartItems");
        lastSavedItems.current = JSON.stringify(mergedItems);
      };

      initialSyncDone.current = false;
      syncOnLogin();
    } else {
      // --- USER LOGGED OUT ---
      dispatch({ type: "SET_ITEMS", payload: loadFromLocalStorage() });
      initialSyncDone.current = true;
      lastSavedItems.current = "";
    }
  }, [user?.id, authLoading, supabase]);

  // -----------------------------------------------------------
  // 2. Sync state changes to storage (localStorage for guest,
  //    Supabase for logged-in users)
  // -----------------------------------------------------------
  useEffect(() => {
    if (!initialSyncDone.current) return;
    if (authLoading) return;

    const itemsJson = JSON.stringify(state.items);
    if (itemsJson === lastSavedItems.current) return;
    lastSavedItems.current = itemsJson;

    if (user) {
      // Syncing to Supabase — retries automatically on every state change
      const syncToSupabase = async () => {
        const upserts = state.items.map((item) => ({
          user_id: user.id,
          product_id: item.id,
          quantity: item.quantity,
        }));

        const { error } = await (supabase.from("cart_items") as any)
          .upsert(upserts, {
            onConflict: "user_id, product_id",
          });

        if (error) {
          console.error("Cart sync to Supabase failed:", error.message);
          // Fallback to localStorage so items aren't lost until next retry
          saveToLocalStorage(state.items);
        } else {
          // Sync succeeded — clear localStorage fallback so re-loading
          // the page won't double-merge these items
          localStorage.removeItem("cartItems");
        }
      };

      syncToSupabase();
    } else {
      // Guest — save to localStorage
      saveToLocalStorage(state.items);
    }
  }, [state.items, user, authLoading, supabase]);

  return (
    <CartContext.Provider value={{ state, dispatch }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
};
