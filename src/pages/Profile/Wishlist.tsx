import { useSelector } from "react-redux";
import { RootState } from "../../store";
import data from "../../data/products.json";
import { Product } from "../../types";
import ProductCard from "../../components/ProductCard";

const products = data as Product[];

export default function Wishlist() {
  const ids = useSelector((s: RootState) => s.wishlist.ids);
  const items = products.filter((p) => ids.includes(p.id));
  return (
    <div>
      <h2>Wishlist</h2>
      {items.length === 0 && <p>No items in your wishlist.</p>}
      <div className="grid">
        {items.map((p) => (
          <div key={p.id} className="col-4 col-md-6">
            <ProductCard product={p} />
          </div>
        ))}
      </div>
    </div>
  );
}