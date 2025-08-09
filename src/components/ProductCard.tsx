import { Link } from "react-router-dom";
import { formatMoney } from "../utils/currency"; // adjust path if needed

type Product = {
  id: string;
  title: string;
  price: number;
  rating?: number;
  image?: string;
  images?: string[];
};

export default function ProductCard({ product }: { product: Product }) {
  const src = product.image || product.images?.[0] || "/images/placeholder.png";

  const onImgError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const el = e.currentTarget;
    if (!el.src.includes("/images/placeholder.png")) {
      el.src = "/images/placeholder.png";
    }
  };

  return (
    <div className="card">
      <Link to={`/product/${product.id}`}>
        <img className="product-image" src={src} alt={product.title} onError={onImgError} />
      </Link>
      <div className="p">
        <Link to={`/product/${product.id}`} className="product-card-title">
          {product.title}
        </Link>
        <div className="row" style={{ justifyContent: "space-between", marginTop: ".5rem" }}>
          <div className="price">${product.price.toFixed(2)}</div>
          
          {product.rating ? <div className="text-muted">★ {product.rating.toFixed(1)}</div> : <span />}
        </div>
        <div className="space" />
        <Link to={`/product/${product.id}`} className="btn block">View details</Link>
      </div>
    </div>
  );
}