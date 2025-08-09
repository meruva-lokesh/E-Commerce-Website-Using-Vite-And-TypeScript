import { Product } from "../types";
import { delay } from "./client";
import data from "../data/products.json";

export type CatalogQuery = {
  q?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  sort?: "price-asc" | "price-desc" | "rating-desc" | "newest";
  page?: number;
  pageSize?: number;
};

const products = (data as Product[]).map((p) => ({ ...p }));

export async function listProducts(query: CatalogQuery = {}) {
  let list = [...products];

  if (query.q) {
    const q = query.q.toLowerCase();
    list = list.filter((p) => p.title.toLowerCase().includes(q) || p.description.toLowerCase().includes(q));
  }
  if (query.category && query.category !== "all") {
    list = list.filter((p) => p.category === query.category);
  }
  if (query.minPrice != null) {
    list = list.filter((p) => p.price >= query.minPrice!);
  }
  if (query.maxPrice != null) {
    list = list.filter((p) => p.price <= query.maxPrice!);
  }
  if (query.minRating != null) {
    list = list.filter((p) => p.rating >= query.minRating!);
  }
  switch (query.sort) {
    case "price-asc": list.sort((a, b) => a.price - b.price); break;
    case "price-desc": list.sort((a, b) => b.price - a.price); break;
    case "rating-desc": list.sort((a, b) => b.rating - a.rating); break;
    case "newest": list.sort((a, b) => (a.id < b.id ? 1 : -1)); break; // fake
  }

  const pageSize = query.pageSize ?? 12;
  const page = query.page ?? 1;
  const total = list.length;
  const start = (page - 1) * pageSize;
  const items = list.slice(start, start + pageSize);

  return delay({ items, total, page, pageSize });
}

export async function getProduct(id: string) {
  const p = products.find((x) => x.id === id);
  if (!p) throw new Error("Product not found");
  return delay(p);
}