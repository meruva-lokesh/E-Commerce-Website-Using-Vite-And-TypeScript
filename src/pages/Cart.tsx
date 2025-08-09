import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../store";
import { removeFromCart, updateQuantity } from "../slices/cartSlice";
import { Product } from "../types";
import data from "../data/products.json";
import { Link, useNavigate } from "react-router-dom";
import { formatPrice } from "../utils/format";
import { formatMoney } from "../utils/currency";

const products = (data as Product[]).reduce(
  (map, p) => ((map[p.id] = p), map),
  {} as Record<string, Product>
);

export default function Cart() {
  const items = useSelector((s: RootState) => s.cart.items);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const lines = items
    .map((it) => {
      const p = products[it.productId];
      return p ? { ...p, quantity: it.quantity } : null;
    })
    .filter(Boolean) as (Product & { quantity: number })[];

  const subtotal = lines.reduce((sum, l) => sum + l.price * l.quantity, 0);
  const tax = Math.round(subtotal * 0.07);
  const total = subtotal + tax;

  return (
    <div className="grid">
      <div className="col-8 col-md-12">
        <h2>Shopping Cart</h2>
        {lines.length === 0 && (
          <p>
            Your cart is empty. <Link to="/catalog">Browse products</Link>
          </p>
        )}
        {lines.map((l) => (
          <div key={l.id} className="card" style={{ marginBottom: ".75rem" }}>
            <div className="p row" style={{ alignItems: "stretch" }}>
              <img
                src={l.images[0] || "/placeholder.png"}
                alt={l.title}
                style={{
                  width: 100,
                  height: 100,
                  objectFit: "cover",
                  borderRadius: ".25rem",
                }}
              />
              <div style={{ flex: 1 }}>
                <strong>{l.title}</strong>
                <div className="space"></div>
                <div className="row">
                  <input
                    className="input"
                    type="number"
                    min={1}
                    style={{ width: "6rem" }}
                    value={l.quantity}
                    onChange={(e) =>
                      dispatch(
                        updateQuantity({
                          productId: l.id,
                          quantity: Number(e.target.value),
                        })
                      )
                    }
                  />
                  <button
                    className="btn"
                    onClick={() => dispatch(removeFromCart(l.id))}
                  >
                    Remove
                  </button>
                </div>
              </div>
              <div style={{ fontWeight: 700, alignSelf: "center" }}>
                {/* Item total using formatMoney */}
                <td>
                  {formatMoney(l.price, l.currency || "INR")}
                </td>
                <td>
                  {formatMoney(l.price * l.quantity, l.currency || "INR")}
                </td>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="col-4 col-md-12">
        <div className="card p">
          <div className="p">
            <h3>Order Summary</h3>
            <div className="row" style={{ justifyContent: "space-between" }}>
              <div>Subtotal</div>
              <div>{formatPrice(subtotal)}</div>
            </div>
            <div className="row" style={{ justifyContent: "space-between" }}>
              <div>Tax</div>
              <div>{formatPrice(tax)}</div>
            </div>
            <hr />
            <div
              className="row"
              style={{ justifyContent: "space-between", fontWeight: 700 }}
            >
              <div>Total</div>
              <div>{formatPrice(total)}</div>
            </div>

            {/* Grand total using formatMoney */}
            <div className="total">{formatMoney(total, "INR")}</div>

            <div className="space"></div>
            <button
              className="btn primary block"
              disabled={lines.length === 0}
              onClick={() => navigate("/checkout")}
            >
              Proceed to Checkout
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
