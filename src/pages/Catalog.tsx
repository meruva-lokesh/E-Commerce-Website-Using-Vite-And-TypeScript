import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import Filters from "../components/Filters";
import { RootState } from "../store";
import { fetchProducts, setQuery } from "../slices/productSlice";
import ProductCard from "../components/ProductCard";
import Pagination from "../components/Pagination";

export default function Catalog() {
  const dispatch = useDispatch<any>();
  const { items, status, query } = useSelector((s: RootState) => (s as any).products);

  // Load products (prefers localStorage; seeds from JSON if empty)
  useEffect(() => {
    if (status === "idle") dispatch(fetchProducts());
  }, [status, dispatch]);

  // Refresh when Admin adds/edits/deletes (localStorage or custom event)
  useEffect(() => {
    const onUpdated = () => dispatch(fetchProducts());
    window.addEventListener("products:updated", onUpdated as EventListener);
    window.addEventListener("storage", onUpdated as EventListener);
    return () => {
      window.removeEventListener("products:updated", onUpdated as EventListener);
      window.removeEventListener("storage", onUpdated as EventListener);
    };
  }, [dispatch]);

  // If your slice doesn't provide `total`, use current items length
  const total = items.length;

  return (
    <div className="grid">
      <div className="col-3 col-md-12">
        {items.length > 0 ? <Filters product={items[0]} /> : <div className="card p">Loading filters…</div>}
      </div>
      <div className="col-9 col-md-12">
        <h2>Catalog</h2>
        {status === "loading" && <p>Loading...</p>}
        {items.length === 0 && status !== "loading" && <p>No products found.</p>}

        <div className="grid">
          {items.map((p: any) => (
            <div key={p.id} className="col-4 col-md-6">
              <ProductCard product={p} />
            </div>
          ))}
        </div>

        <Pagination
          page={query.page ?? 1}
          pageSize={query.pageSize ?? 12}
          total={total}
          onPage={(p) => {
            dispatch(setQuery({ page: p }));
            dispatch(fetchProducts());
          }}
        />
      </div>
    </div>
  );
}