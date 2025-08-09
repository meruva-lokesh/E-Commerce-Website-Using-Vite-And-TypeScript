import { Link } from "react-router-dom";
import { Product } from "../types";
import { formatPrice } from "../utils/format";
import { useDispatch, useSelector } from "react-redux";
import { addToCart } from "../slices/cartSlice";
import { toggleWishlist } from "../slices/wishlistSlice";
import { RootState } from "../store";

export default function ProductCard({ product }: { product: Product }) {
  const dispatch = useDispatch();
  const wishlist = useSelector((s: RootState) => s.wishlist.ids);
  const wish = wishlist.includes(product.id);
  return (
    <div className="card">
      <Link to={`/product/${product.id}`}>
        <img src={product.images[0] || "/placeholder.png"} alt={product.title} loading="lazy" />
      </Link>
      <div className="p" style={{ display: "flex", flexDirection: "column", gap: ".5rem" }}>
        <Link to={`/product/${product.id}`}><strong>{product.title}</strong></Link>
        <div style={{ color: "#6b7280", fontSize: ".9rem" }}>{product.category} · ⭐ {product.rating.toFixed(1)}</div>
        <div style={{ marginTop: ".25rem", fontWeight: 700 }}>{formatPrice(product.price)}</div>
        <div className="row" style={{ marginTop: ".25rem" }}>
          <button className="btn" onClick={() => dispatch(toggleWishlist(product.id))}>{wish ? "♥ Wishlisted" : "♡ Wishlist"}</button>
          <button className="btn primary" onClick={() => dispatch(addToCart({ productId: product.id }))}>Add to Cart</button>
        </div>
      </div>
    </div>
  );
}