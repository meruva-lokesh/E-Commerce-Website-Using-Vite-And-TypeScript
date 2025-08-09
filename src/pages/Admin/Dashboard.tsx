import { useEffect, useMemo, useState } from "react";
import { formatMoney } from "../../utils/currency";

type Product = {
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

type Draft = Partial<Product> & { imagesText?: string; tagsText?: string };

const STORAGE_KEY = "products";

function loadProducts(): Product[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return [];
    return arr.map(normalizeProduct);
  } catch {
    return [];
  }
}

function saveProducts(items: Product[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    // Broadcast a custom event so other parts of the app can react if needed
    window.dispatchEvent(new CustomEvent("products:updated", { detail: { count: items.length } }));
  } catch {
    // ignore
  }
}

function normalizeProduct(p: any): Product {
  const images: string[] = Array.isArray(p?.images)
    ? p.images.filter(Boolean)
    : (p?.image ? [p.image] : []);
  const image = p?.image || images[0] || undefined;
  const tags: string[] = Array.isArray(p?.tags) ? p.tags : [];
  return {
    id: String(p?.id ?? ""),
    title: String(p?.title ?? ""),
    description: String(p?.description ?? ""),
    price: typeof p?.price === "number" ? p.price : Number(p?.price ?? 0),
    currency: p?.currency ?? "USD",
    category: p?.category ?? "",
    rating: typeof p?.rating === "number" ? p.rating : undefined,
    image,
    images,
    stock: typeof p?.stock === "number" ? p.stock : 0,
    tags,
    brand: p?.brand ?? undefined
  };
}

function nextId(existing: Product[], prefix = "p"): string {
  const nums = existing
    .map((p) => Number(String(p.id).replace(/^\D+/g, "")) || 0)
    .filter((n) => !Number.isNaN(n));
  const max = nums.length ? Math.max(...nums) : 0;
  const n = String(max + 1).padStart(3, "0");
  return `${prefix}${n}`;
}

export default function AdminDashboard() {
  // Optional soft-guard in case route isn’t protected
  const [isAdmin, setIsAdmin] = useState<boolean>(true);
  useEffect(() => {
    try {
      const raw = localStorage.getItem("auth_user");
      const user = raw ? JSON.parse(raw) : null;
      setIsAdmin(!!user?.isAdmin);
    } catch {
      setIsAdmin(false);
    }
  }, []);

  const [items, setItems] = useState<Product[]>([]);
  const [status, setStatus] = useState<"idle" | "loading" | "ready">("idle");

  // New product drawer
  const [newOpen, setNewOpen] = useState(false);
  const [newDraft, setNewDraft] = useState<Draft>({ currency: "USD", stock: 0, price: 0 });

  // Edit product inline
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft>({});

  // Load from localStorage once
  useEffect(() => {
    setStatus("loading");
    const loaded = loadProducts();
    setItems(loaded);
    setStatus("ready");
  }, []);

  const list = useMemo(() => items, [items]);

  const startEdit = (p: Product) => {
    setEditing(p.id);
    setDraft({
      ...p,
      imagesText: (p.images && p.images.length ? p.images : (p.image ? [p.image] : [])).join(", "),
      tagsText: (p.tags || []).join(", ")
    });
  };

  const cancelEdit = () => {
    setEditing(null);
    setDraft({});
  };

  const saveEdit = () => {
    if (!editing) return;
    const images = (draft.imagesText || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const tags = (draft.tagsText || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const updated: Product = normalizeProduct({
      ...draft,
      id: editing,
      image: images[0],
      images,
      tags
    });

    if (!updated.title) return alert("Title is required");
    if (Number.isNaN(updated.price)) return alert("Price must be a number");

    setItems((prev) => {
      const next = prev.map((x) => (x.id === editing ? updated : x));
      saveProducts(next);
      return next;
    });
    cancelEdit();
  };

  const remove = (id: string) => {
    if (!confirm("Delete this product?")) return;
    setItems((prev) => {
      const next = prev.filter((x) => x.id !== id);
      saveProducts(next);
      return next;
    });
  };

  const saveNew = () => {
    if (!newDraft.title) return alert("Title is required");
    const images = (newDraft.imagesText || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const tags = (newDraft.tagsText || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    let candidate: Product = normalizeProduct({
      ...newDraft,
      id: "", // will assign below
      image: images[0],
      images,
      tags
    });

    setItems((prev) => {
      const id = nextId(prev);
      candidate = { ...candidate, id };
      const next = [candidate, ...prev];
      saveProducts(next);
      return next;
    });

    setNewOpen(false);
    setNewDraft({ currency: "USD", stock: 0, price: 0 });
  };

  if (!isAdmin) {
    return (
      <div className="container">
        <div className="card p">
          <h2>Admin Dashboard</h2>
          <p>You must be an admin to view this page.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="row" style={{ justifyContent: "space-between", marginBottom: "1rem" }}>
        <h2>Admin Dashboard</h2>
        <button className="btn" onClick={() => window.location.hash = "#/catalog"}>View Catalog</button>
      </div>

      <div className="card p" style={{ marginBottom: "1rem" }}>
        <div className="row" style={{ justifyContent: "space-between" }}>
          <h3>Products</h3>
          <button className="btn primary" onClick={() => setNewOpen((s) => !s)}>
            {newOpen ? "Close" : "Add product"}
          </button>
        </div>

        {newOpen && (
          <div className="p" style={{ padding: 0, marginTop: ".75rem" }}>
            <div className="grid">
              <div className="col-6 col-md-12">
                <label className="label">Title</label>
                <input className="input" value={newDraft.title || ""} onChange={(e) => setNewDraft((d) => ({ ...d, title: e.target.value }))} />
              </div>
              <div className="col-3 col-md-6">
                <label className="label">Price</label>
                <input className="input" type="number" step="0.01" value={newDraft.price ?? 0} onChange={(e) => setNewDraft((d) => ({ ...d, price: Number(e.target.value) }))} />
              </div>
              <div className="col-3 col-md-6">
                <label className="label">Currency</label>
                <input className="input" value={newDraft.currency || "USD"} onChange={(e) => setNewDraft((d) => ({ ...d, currency: e.target.value }))} />
              </div>
              <div className="col-4 col-md-6">
                <label className="label">Stock</label>
                <input className="input" type="number" value={newDraft.stock ?? 0} onChange={(e) => setNewDraft((d) => ({ ...d, stock: Number(e.target.value) }))} />
              </div>
              <div className="col-4 col-md-6">
                <label className="label">Category</label>
                <input className="input" value={newDraft.category || ""} onChange={(e) => setNewDraft((d) => ({ ...d, category: e.target.value }))} />
              </div>
              <div className="col-4 col-md-12">
                <label className="label">Brand (optional)</label>
                <input className="input" value={newDraft.brand || ""} onChange={(e) => setNewDraft((d) => ({ ...d, brand: e.target.value }))} />
              </div>
              <div className="col-12">
                <label className="label">Description</label>
                <textarea className="input" rows={3} value={newDraft.description || ""} onChange={(e) => setNewDraft((d) => ({ ...d, description: e.target.value }))} />
              </div>
              <div className="col-12">
                <label className="label">Images (comma-separated URLs/paths)</label>
                <input
                  className="input"
                  placeholder="/images/products/p014.jpg, /images/products/p014-alt1.jpg"
                  value={newDraft.imagesText || ""}
                  onChange={(e) => setNewDraft((d) => ({ ...d, imagesText: e.target.value }))}
                />
                <p className="text-muted" style={{ marginTop: ".4rem" }}>
                  Put files in public/images/products and reference them as /images/products/filename.jpg
                </p>
              </div>
              <div className="col-12">
                <label className="label">Tags (comma-separated)</label>
                <input
                  className="input"
                  placeholder="fitness, wearable"
                  value={newDraft.tagsText || ""}
                  onChange={(e) => setNewDraft((d) => ({ ...d, tagsText: e.target.value }))}
                />
              </div>
            </div>
            <div className="row" style={{ justifyContent: "flex-end", marginTop: ".75rem" }}>
              <button className="btn" onClick={() => setNewOpen(false)}>Cancel</button>
              <button className="btn primary" onClick={saveNew}>Save</button>
            </div>
          </div>
        )}
      </div>

      <div className="card">
        <div className="p" style={{ overflowX: "auto" }}>
          {status !== "ready" ? (
            <p>Loading...</p>
          ) : list.length === 0 ? (
            <div style={{ padding: ".5rem 0" }}>
              <p>No products yet. Click “Add product” to create your first product.</p>
            </div>
          ) : (
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ textAlign: "left" }}>
                  <th style={{ padding: ".5rem" }}>Image</th>
                  <th style={{ padding: ".5rem" }}>Title</th>
                  <th style={{ padding: ".5rem" }}>Price</th>
                  <th style={{ padding: ".5rem" }}>Stock</th>
                  <th style={{ padding: ".5rem" }}>Category</th>
                  <th style={{ padding: ".5rem" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {list.map((p) => (
                  <tr key={p.id} style={{ borderTop: "1px solid var(--border)" }}>
                    <td style={{ padding: ".5rem" }}>
                      <img
                        src={p.image || p.images?.[0] || "/images/placeholder.png"}
                        alt={p.title}
                        style={{ width: 64, height: 64, objectFit: "cover", borderRadius: 8 }}
                        onError={(e) => {
                          const el = e.currentTarget;
                          if (!el.src.includes("/images/placeholder.png")) el.src = "/images/placeholder.png";
                        }}
                      />
                    </td>
                    <td style={{ padding: ".5rem", minWidth: 220 }}>
                      {editing === p.id ? (
                        <input
                          className="input"
                          value={draft.title || ""}
                          onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))}
                        />
                      ) : (
                        p.title
                      )}
                    </td>
                    <td style={{ padding: ".5rem", minWidth: 150 }}>
                      {editing === p.id ? (
                        <div className="row">
                          <input
                            className="input"
                            type="number"
                            step="0.01"
                            value={draft.price ?? 0}
                            onChange={(e) => setDraft((d) => ({ ...d, price: Number(e.target.value) }))}
                          />
                          <input
                            className="input"
                            style={{ width: 90 }}
                            value={draft.currency || p.currency || "USD"}
                            onChange={(e) => setDraft((d) => ({ ...d, currency: e.target.value }))}
                          />
                        </div>
                      ) : (
                        `${p.currency ?? "USD"} ${p.price.toFixed(2)}`
                      )}
                    </td>
                    <td style={{ padding: ".5rem", minWidth: 100 }}>
                      {editing === p.id ? (
                        <input
                          className="input"
                          type="number"
                          value={draft.stock ?? 0}
                          onChange={(e) => setDraft((d) => ({ ...d, stock: Number(e.target.value) }))}
                        />
                      ) : (
                        p.stock ?? 0
                      )}
                    </td>
                    <td style={{ padding: ".5rem", minWidth: 140 }}>
                      {editing === p.id ? (
                        <input
                          className="input"
                          value={draft.category || ""}
                          onChange={(e) => setDraft((d) => ({ ...d, category: e.target.value }))}
                        />
                      ) : (
                        p.category || ""
                      )}
                    </td>
                    <td style={{ padding: ".5rem", minWidth: 320 }}>
                      {editing === p.id ? (
                        <div>
                          <div className="row">
                            <button className="btn" onClick={cancelEdit}>Cancel</button>
                            <button className="btn primary" onClick={saveEdit}>Save</button>
                          </div>
                          <div style={{ marginTop: ".5rem" }}>
                            <label className="label">Images (comma-separated)</label>
                            <input
                              className="input"
                              value={draft.imagesText || ""}
                              onChange={(e) => setDraft((d) => ({ ...d, imagesText: e.target.value }))}
                            />
                            <label className="label" style={{ marginTop: ".5rem" }}>Description</label>
                            <textarea
                              className="input"
                              rows={2}
                              value={draft.description || ""}
                              onChange={(e) => setDraft((d) => ({ ...d, description: e.target.value }))}
                            />
                            <label className="label" style={{ marginTop: ".5rem" }}>Tags (comma-separated)</label>
                            <input
                              className="input"
                              value={draft.tagsText || ""}
                              onChange={(e) => setDraft((d) => ({ ...d, tagsText: e.target.value }))}
                            />
                            <label className="label" style={{ marginTop: ".5rem" }}>Brand</label>
                            <input
                              className="input"
                              value={draft.brand || ""}
                              onChange={(e) => setDraft((d) => ({ ...d, brand: e.target.value }))}
                            />
                          </div>
                        </div>
                      ) : (
                        <div className="row">
                          <button className="btn" onClick={() => startEdit(p)}>Edit</button>
                          <button className="btn" onClick={() => remove(p.id)}>Delete</button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <div className="space" />
      <div className="card p">
        <h3>Image help</h3>
        <ul>
          <li>Put product images in public/images/products</li>
          <li>Reference them as /images/products/your-file.jpg (absolute path)</li>
          <li>Prefer JPG/WEBP ~800×800, lowercase names, no spaces (use hyphens)</li>
        </ul>
      </div>
    </div>
  );
}