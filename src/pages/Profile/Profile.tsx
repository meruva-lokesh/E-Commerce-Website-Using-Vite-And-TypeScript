import { useSelector, useDispatch } from "react-redux";
import { RootState } from "../../store";
import { Link } from "react-router-dom";
import { saveProfile } from "../../slices/authSlice";
import { FormEvent, useState } from "react";

export default function Profile() {
  const user = useSelector((s: RootState) => s.auth.user)!;
  const dispatch = useDispatch<any>();
  const [name, setName] = useState(user.name);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    await dispatch(saveProfile({ name })).unwrap();
    alert("Profile updated");
  };

  return (
    <div className="grid">
      <div className="col-4 col-md-12">
        <div className="card p">
          <div className="p">
            <h3>My Account</h3>
            <ul>
              <li><Link to="/profile">Profile</Link></li>
              <li><Link to="/profile/orders">Orders</Link></li>
              <li><Link to="/profile/wishlist">Wishlist</Link></li>
            </ul>
          </div>
        </div>
      </div>
      <div className="col-8 col-md-12">
        <h2>Profile</h2>
        <form onSubmit={submit} className="card p">
          <div className="p">
            <label className="label">Name</label>
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
            <div className="space"></div>
            <div><strong>Email:</strong> {user.email}</div>
            <div className="space"></div>
            <button className="btn primary">Save</button>
          </div>
        </form>
      </div>
    </div>
  );
}