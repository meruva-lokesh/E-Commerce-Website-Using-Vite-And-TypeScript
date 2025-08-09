import { FormEvent, useState } from "react";
import { Address } from "../types";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../store";
import { placeOrder } from "../slices/ordersSlice";
import { useNavigate } from "react-router-dom";
import { formatMoney } from "../utils/currency";

const emptyAddr: Address = { fullName: "", line1: "", city: "", state: "", postalCode: "", country: "" };

export default function Checkout() {
  const [address, setAddress] = useState<Address>(emptyAddr);
  const [card, setCard] = useState({ number: "", name: "", exp: "", cvc: "" });
  const cart = useSelector((s: RootState) => s.cart.items);
  const user = useSelector((s: RootState) => s.auth.user)!;
  const dispatch = useDispatch<any>();
  const navigate = useNavigate();

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const ord = await dispatch(placeOrder({ userId: user.id, cart, address })).unwrap();
    navigate(`/order-confirmation/${ord.id}`);
  };

  return (
    <form onSubmit={submit} className="grid">
      <div className="col-8 col-md-12">
        <h2>Checkout</h2>
        <div className="card p">
          <div className="p" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: ".75rem" }}>
            <div style={{ gridColumn: "span 2" }}>
              <label className="label">Full Name</label>
              <input className="input" value={address.fullName} onChange={(e) => setAddress({ ...address, fullName: e.target.value })} required />
            </div>
            <div style={{ gridColumn: "span 2" }}>
              <label className="label">Address Line 1</label>
              <input className="input" value={address.line1} onChange={(e) => setAddress({ ...address, line1: e.target.value })} required />
            </div>
            <div style={{ gridColumn: "span 2" }}>
              <label className="label">Address Line 2</label>
              <input className="input" value={address.line2 ?? ""} onChange={(e) => setAddress({ ...address, line2: e.target.value })} />
            </div>
            <div>
              <label className="label">City</label>
              <input className="input" value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })} required />
            </div>
            <div>
              <label className="label">State</label>
              <input className="input" value={address.state} onChange={(e) => setAddress({ ...address, state: e.target.value })} required />
            </div>
            <div>
              <label className="label">Postal Code</label>
              <input className="input" value={address.postalCode} onChange={(e) => setAddress({ ...address, postalCode: e.target.value })} required />
            </div>
            <div>
              <label className="label">Country</label>
              <input className="input" value={address.country} onChange={(e) => setAddress({ ...address, country: e.target.value })} required />
            </div>
          </div>
        </div>

        <div className="space"></div>

        <div className="card p">
          <div className="p" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: ".75rem" }}>
            <div style={{ gridColumn: "span 2" }}>
              <label className="label">Card Number (mock)</label>
              <input className="input" value={card.number} onChange={(e) => setCard({ ...card, number: e.target.value })} required />
            </div>
            <div>
              <label className="label">Name on Card</label>
              <input className="input" value={card.name} onChange={(e) => setCard({ ...card, name: e.target.value })} required />
            </div>
            <div>
              <label className="label">Expiry</label>
              <input className="input" placeholder="MM/YY" value={card.exp} onChange={(e) => setCard({ ...card, exp: e.target.value })} required />
            </div>
            <div>
              <label className="label">CVC</label>
              <input className="input" value={card.cvc} onChange={(e) => setCard({ ...card, cvc: e.target.value })} required />
            </div>
          </div>
        </div>

        <div className="space"></div>
        <button className="btn primary">Place Order</button>
      </div>
    </form>
  );
}