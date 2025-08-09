import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { CartItem } from "../types";
import { RootState } from "@/store";

const LS_KEY = "cart";

function load(): CartItem[] {
  try { return JSON.parse(localStorage.getItem(LS_KEY) || "[]"); } catch { return []; }
}
function save(items: CartItem[]) {
  localStorage.setItem(LS_KEY, JSON.stringify(items));
}

type CartState = { items: CartItem[] };
const initialState: CartState = { items: load() };

const slice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addToCart(state, action: PayloadAction<{ productId: string; quantity?: number }>) {
      const { productId, quantity = 1 } = action.payload;
      const found = state.items.find((i) => i.productId === productId);
      if (found) found.quantity += quantity;
      else state.items.push({ productId, quantity });
      save(state.items);
    },
    removeFromCart(state, action: PayloadAction<string>) {
      state.items = state.items.filter((i) => i.productId !== action.payload);
      save(state.items);
    },
    updateQuantity(state, action: PayloadAction<{ productId: string; quantity: number }>) {
      const item = state.items.find((i) => i.productId === action.payload.productId);
      if (item) item.quantity = Math.max(1, action.payload.quantity);
      save(state.items);
    },
    clearCart(state) {
      state.items = [];
      save(state.items);
    }
  }
});

export const { addToCart, removeFromCart, updateQuantity, clearCart } = slice.actions;
export default slice.reducer;

export const selectCartCount = (state: RootState) => state.cart.items.reduce((n, i) => n + i.quantity, 0);