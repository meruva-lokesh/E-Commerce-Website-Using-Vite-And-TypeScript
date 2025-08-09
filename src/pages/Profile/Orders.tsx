import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchOrders } from "../../slices/ordersSlice";
import { RootState } from "../../store";
import { formatPrice } from "../../utils/format";
import { Link } from "react-router-dom";

export default function Orders() {
  const user = useSelector((s: RootState) => s.auth.user)!;
  const orders = useSelector((s: RootState) => s.orders.items);
  const dispatch = useDispatch<any>();

  useEffect(() => {
    dispatch(fetchOrders(user.id));
  }, [dispatch, user.id]);

  return (
    <div>
      <h2>My Orders</h2>
      {orders.length === 0 && <p>No orders yet.</p>}
      <div style={{ display: "grid", gap: ".75rem" }}>
        {orders.map((o) => (
          <div key={o.id} className="card p">
            <div className="p">
              <div className="row" style={{ justifyContent: "space-between" }}>
                <div>
                  <div><strong>Order:</strong> {o.id}</div>
                  <div style={{ color: "#6b7280" }}>{new Date(o.createdAt).toLocaleString()}</div>
                </div>
                <div><strong>{formatPrice(o.total)}</strong></div>
              </div>
              <ul>
                {o.items.map((i) => (
                  <li key={i.productId}>{i.title} × {i.quantity} — {formatPrice(i.price * i.quantity)}</li>
                ))}
              </ul>
              <Link className="btn" to={`/order-confirmation/${o.id}`}>View</Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}