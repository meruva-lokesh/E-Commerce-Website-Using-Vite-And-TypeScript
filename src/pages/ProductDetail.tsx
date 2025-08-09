import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getProduct } from "../api/products";
import { Product } from "../types";
import { formatPrice } from "../utils/format";
import { useDispatch } from "react-redux";
import { addToCart } from "../slices/cartSlice";
import { formatMoney } from "../utils/currency";

export default function ProductDetail() {
  const { id = "" } = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [qty, setQty] = useState(1);
  const [error, setError] = useState<string | undefined>();
  const dispatch = useDispatch();

  useEffect(() => {
    getProduct(id).then(setProduct).catch((e) => setError(e.message));
  }, [id]);

  if (error) return <p>Error: {error}</p>;
  if (!product) return <p>Loading...</p>;

  return (
    <div className="grid">
      <div className="col-6 col-md-12">
        <img src={product.images[0] || "/placeholder.png"} alt={product.title} style={{ width: "100%", borderRadius: ".5rem" }} />
      </div>
      <div className="col-6 col-md-12">
        <h1>{product.title}</h1>
        <div style={{ color: "#6b7280" }}>{product.category} · ⭐ {product.rating.toFixed(1)}</div>
        <div style={{ margin: "1rem 0", fontWeight: 700, fontSize: "1.25rem" }}>{formatPrice(product.price)}</div>
        <p>{product.description}</p>
        <div className="row" style={{ marginTop: "1rem" }}>
          <input type="number" min={1} className="input" style={{ width: "6rem" }} value={qty} onChange={(e) => setQty(Math.max(1, Number(e.target.value)))} />
          <span className="price">{formatMoney(product.price, product.currency || "INR")}</span>
          <button className="btn primary" onClick={() => dispatch(addToCart({ productId: product.id, quantity: qty }))}>Add to Cart</button>
        </div>
        <div style={{ marginTop: "1rem", color: "#6b7280" }}>Stock: {product.stock}</div>
      </div>
    </div>
  );
}