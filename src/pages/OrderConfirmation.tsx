import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchOrder } from "../slices/ordersSlice";
import { RootState } from "../store";
import { useParams, Link } from "react-router-dom";
import { formatPrice } from "../utils/format";

export default function OrderConfirmation() {
  const { orderId = "" } = useParams();
  const dispatch = useDispatch<any>();
  const order = useSelector((s: RootState) => s.orders.current);

  useEffect(() => {
    dispatch(fetchOrder(orderId));
  }, [orderId, dispatch]);

  if (!order) return <p>Loading...</p>;

  return (
    <div>
      <h2>Thank you! Your order is confirmed.</h2>
      <p>Order ID: <strong>{order.id}</strong></p>
      <div className="card p">
        <div className="p">
          <h3>Summary</h3>
          <ul>
            {order.items.map((i) => (
              <li key={i.productId}>{i.title} × {i.quantity} — {formatPrice(i.price * i.quantity)}</li>
            ))}
          </ul>
          <div className="row" style={{ justifyContent: "space-between" }}>
            <div>Total</div><div><strong>{formatPrice(order.total)}</strong></div>
          </div>
        </div>
      </div>
      <div className="space"></div>
      <Link className="btn" to="/profile/orders">View Orders</Link>
      <span style={{ margin: "0 .5rem" }}></span>
      <Link className="btn primary" to="/catalog">Continue Shopping</Link>
    </div>
  );
}