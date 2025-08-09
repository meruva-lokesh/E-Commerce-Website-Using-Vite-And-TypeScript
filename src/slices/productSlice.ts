import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { RootState } from "../store";
// If resolveJsonModule is enabled in tsconfig, this import works.
// Otherwise, you can move products.json to public/data/products.json and fetch it.
import defaultProducts from "../data/products.json";

export type Product = {
  id: string;
  title: string;
  description?: string;
  price: number;
  currency?: string;
  category?: string;
  rating?: number;
  image?: string;
  images?: string[];
  stock?: number;
  tags?: string[];
  brand?: string;
};

type Query = {
  page: number;
  pageSize: number;
  sort?: "newest" | "price-asc" | "price-desc";
};

type ProductsState = {
  items: Product[];
  status: "idle" | "loading" | "succeeded" | "failed";
  error?: string;
  query: Query;
};

const STORAGE_KEY = "products";

function loadFromLocalStorage(): Product[] | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Product[]) : null;
  } catch {
    return null;
  }
}

function saveToLocalStorage(items: Product[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // ignore
  }
}

function normalizeProduct(p: any): Product {
  const image = p.image || (Array.isArray(p.images) && p.images[0]) || undefined;
  const images = p.images && Array.isArray(p.images) ? p.images : image ? [image] : [];
  return {
    id: String(p.id),
    title: p.title,
    description: p.description ?? "",
    price: typeof p.price === "number" ? p.price : Number(p.price ?? 0),
    currency: p.currency ?? "USD",
    category: p.category ?? "",
    rating: typeof p.rating === "number" ? p.rating : undefined,
    image,
    images,
    stock: typeof p.stock === "number" ? p.stock : 0,
    tags: Array.isArray(p.tags) ? p.tags : [],
    brand: p.brand ?? undefined
  };
}

function nextId(existing: Product[], prefix = "p"): string {
  // Find max numeric suffix and increment (p001, p014, etc.)
  const nums = existing
    .map((p) => Number(String(p.id).replace(/^\D+/g, "")) || 0)
    .filter((n) => !Number.isNaN(n));
  const max = nums.length ? Math.max(...nums) : 0;
  const n = String(max + 1).padStart(3, "0");
  return `${prefix}${n}`;
}

export const fetchProducts = createAsyncThunk<Product[]>(
  "products/fetchProducts",
  async () => {
    // Prefer localStorage; if empty, seed with defaultProducts
    const local = loadFromLocalStorage();
    if (local && local.length) {
      return local.map(normalizeProduct);
    }
    const seeded = (defaultProducts as any[]).map(normalizeProduct);
    saveToLocalStorage(seeded);
    return seeded;
  }
);

const initialState: ProductsState = {
  items: [],
  status: "idle",
  query: { page: 1, pageSize: 12, sort: "newest" }
};

const productSlice = createSlice({
  name: "products",
  initialState,
  reducers: {
    setQuery(state, action: PayloadAction<Partial<Query>>) {
      state.query = { ...state.query, ...action.payload };
    },
    addProduct(state, action: PayloadAction<Omit<Product, "id"> & { id?: string }>) {
      const item = normalizeProduct({ ...action.payload });
      if (!item.id || state.items.some((p) => p.id === item.id)) {
        item.id = nextId(state.items);
      }
      // Ensure image is first of images
      item.image = item.image || item.images?.[0] || undefined;
      if (item.image && (!item.images || item.images.length === 0)) {
        item.images = [item.image];
      }
      state.items.unshift(item);
      saveToLocalStorage(state.items);
    },
    updateProduct(state, action: PayloadAction<Product>) {
      const updated = normalizeProduct(action.payload);
      const idx = state.items.findIndex((p) => p.id === updated.id);
      if (idx !== -1) {
        // Keep image as first
        updated.image = updated.image || updated.images?.[0] || state.items[idx].image;
        if (updated.image && (!updated.images || updated.images.length === 0)) {
          updated.images = [updated.image];
        }
        state.items[idx] = updated;
        saveToLocalStorage(state.items);
      }
    },
    deleteProduct(state, action: PayloadAction<string>) {
      state.items = state.items.filter((p) => p.id !== action.payload);
      saveToLocalStorage(state.items);
    },
    bulkReplace(state, action: PayloadAction<Product[]>) {
      state.items = action.payload.map(normalizeProduct);
      saveToLocalStorage(state.items);
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload.map(normalizeProduct);
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message;
      });
  }
});

export const { setQuery, addProduct, updateProduct, deleteProduct, bulkReplace } = productSlice.actions;

export const selectProducts = (s: RootState) => (s as any).products.items as Product[];
export const selectProductsStatus = (s: RootState) => (s as any).products.status as ProductsState["status"];

export default productSlice.reducer;