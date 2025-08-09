import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "../../store";
import { fetchProducts, addProduct, updateProduct, deleteProduct, type Product } from "../../slices/productSlice";

type Draft = Partial<Product> & { imagesText?: string };

export default function AdminProducts() {
  const dispatch = useDispatch<any>();
  const { items, status } = useSelector((s: RootState) => (s as any).products);
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft>({});
  const [newItemOpen, setNewItemOpen] = useState(false);
  const [newDraft, setNewDraft] = useState<Draft>({ currency: "USD", stock: 0, price: 0 });

  useEffect(() => {
    if (status === "idle") dispatch(fetchProducts());
  }, [status, dispatch]);

  const list = useMemo(() => items as Product[], [items]);

  const startEdit = (p: Product) => {
    setEditing(p.id);
    setDraft({
      ...p,
      imagesText: (p.images || (p.image ? [p.image] : [])).join(", ")
    });
  };

  const cancelEdit = () => {
    setEditing(null);
    setDraft({});
  };

  const saveEdit = () => {
    if (!editing) return;
    const images = (draft.imagesText || "").split(",").map((s) => s.trim()).filter(Boolean);
    const payload: Product = {
      id: editing,
      title: draft.title || "",
      description: draft.description || "",
      price: Number(draft.price || 0),
      currency: draft.currency || "USD",
      category: draft.category || "",
      rating: draft.rating ?? undefined,
      image: images[0],
      images,
      stock: Number(draft.stock ?? 0),
      tags: draft.tags || [],
      brand: draft.brand
    };
    dispatch(updateProduct(payload));
    cancelEdit();
  };

  const saveNew = () => {
    if (!newDraft.title) return alert("Title is required");
    const images = (newDraft.imagesText || "").split(",").map((s) => s.trim()).filter(Boolean);
    dispatch(addProduct({
      title: newDraft.title!,
      description: newDraft.description || "",
      price: Number(newDraft.price || 0),
      currency: newDraft.currency || "USD",
      category: newDraft.category || "",
      rating: newDraft.rating ?? undefined,
      image: images[0],
      images,
      stock: Number(newDraft.stock ?? 0),
      tags: newDraft.tags || [],
      brand: newDraft.brand
    }));
    setNewItemOpen(false);
    setNewDraft({ currency: "USD", stock: 0, price: 0 });
  };

  const remove = (id: string) => {
    if (confirm("Delete this product?")) {
      dispatch(deleteProduct(id));
    }
  };

  return (
    <div className="container">
      <div className="row" style={{ justifyContent: "space-between", marginBottom: "1rem" }}>
        <h2>Admin · Products</h2>
        <button className="btn primary" onClick={() => setNewItemOpen((s) => !s)}>
          {newItemOpen ? "Close" : "Add product"}
        </button>
      </div>

      {newItemOpen && (
        <div className="card p" style={{ marginBottom: "1rem" }}>
          <h3>Create product</h3>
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
              <label className="label">Stock</label>
              <input className="input" type="number" value={newDraft.stock ?? 0} onChange={(e) => setNewDraft((d) => ({ ...d, stock: Number(e.target.value) }))} />
            </div>
            <div className="col-4 col-md-6">
              <label className="label">Category</label>
              <input className="input" value={newDraft.category || ""} onChange={(e) => setNewDraft((d) => ({ ...d, category: e.target.value }))} />
            </div>
            <div className="col-4 col-md-6">
              <label className="label">Currency</label>
              <input className="input" value={newDraft.currency || "USD"} onChange={(e) => setNewDraft((d) => ({ ...d, currency: e.target.value }))} />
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
              <input className="input" placeholder="/images/products/p014.jpg, /images/products/p014-alt1.jpg"
                value={newDraft.imagesText || ""} onChange={(e) => setNewDraft((d) => ({ ...d, imagesText: e.target.value }))} />
              <p className="text-muted" style={{ marginTop: ".5rem" }}>
                Put your files in public/images/products and reference them as /images/products/filename.jpg
              </p>
            </div>
          </div>
          <div className="row" style={{ justifyContent: "flex-end", marginTop: ".75rem" }}>
            <button className="btn" onClick={() => setNewItemOpen(false)}>Cancel</button>
            <button className="btn primary" onClick={saveNew}>Save</button>
          </div>
        </div>
      )}

      <div className="card">
        <div className="p" style={{ overflowX: "auto" }}>
          {status === "loading" ? (
            <p>Loading...</p>
          ) : (
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ textAlign: "left" }}>
                  <th>Image</th>
                  <th>Title</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Category</th>
                  <th style={{ width: 160 }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {list.map((p) => (
                  <tr key={p.id} style={{ borderTop: "1px solid var(--border)" }}>
                    <td style={{ padding: ".5rem .5rem" }}>
                      <img src={p.image || p.images?.[0] || "/images/placeholder.png"} alt={p.title} style={{ width: 64, height: 64, objectFit: "cover", borderRadius: 8 }} />
                    </td>
                    <td style={{ padding: ".5rem .5rem", minWidth: 220 }}>
                      {editing === p.id ? (
                        <input className="input" value={draft.title || ""} onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))} />
                      ) : (
                        p.title
                      )}
                    </td>
                    <td style={{ padding: ".5rem .5rem", minWidth: 120 }}>
                      {editing === p.id ? (
                        <input className="input" type="number" step="0.01" value={draft.price ?? 0} onChange={(e) => setDraft((d) => ({ ...d, price: Number(e.target.value) }))} />
                      ) : (
                        `${p.currency ?? "USD"} ${p.price.toFixed(2)}`
                      )}
                    </td>
                    <td style={{ padding: ".5rem .5rem", minWidth: 80 }}>
                      {editing === p.id ? (
                        <input className="input" type="number" value={draft.stock ?? 0} onChange={(e) => setDraft((d) => ({ ...d, stock: Number(e.target.value) }))} />
                      ) : (
                        p.stock ?? 0
                      )}
                    </td>
                    <td style={{ padding: ".5rem .5rem", minWidth: 120 }}>
                      {editing === p.id ? (
                        <input className="input" value={draft.category || ""} onChange={(e) => setDraft((d) => ({ ...d, category: e.target.value }))} />
                      ) : (
                        p.category
                      )}
                    </td>
                    <td style={{ padding: ".5rem .5rem", minWidth: 260 }}>
                      {editing === p.id ? (
                        <div className="row">
                          <button className="btn" onClick={cancelEdit}>Cancel</button>
                          <button className="btn primary" onClick={saveEdit}>Save</button>
                        </div>
                      ) : (
                        <div className="row">
                          <button className="btn" onClick={() => startEdit(p)}>Edit</button>
                          <button className="btn" onClick={() => remove(p.id)}>Delete</button>
                        </div>
                      )}
                      {editing === p.id && (
                        <div style={{ marginTop: ".5rem" }}>
                          <label className="label">Images (comma-separated)</label>
                          <input className="input" value={draft.imagesText || ""} onChange={(e) => setDraft((d) => ({ ...d, imagesText: e.target.value }))} />
                          <label className="label" style={{ marginTop: ".5rem" }}>Description</label>
                          <textarea className="input" rows={2} value={draft.description || ""} onChange={(e) => setDraft((d) => ({ ...d, description: e.target.value }))} />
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
          <li>Reference them as /images/products/your-file.jpg</li>
          <li>Use JPG/WEBP ~800×800, lowercase names, no spaces</li>
        </ul>
      </div>
    </div>
  );
}