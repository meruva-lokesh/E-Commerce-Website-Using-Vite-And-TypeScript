import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../store";
import { selectCartCount } from "../slices/cartSlice";
import { logout } from "../slices/authSlice";
import { setQuery, fetchProducts } from "../slices/productSlice";
import { FormEvent, useState } from "react";

export default function Navbar() {
  const cartCount = useSelector(selectCartCount);
  const user = useSelector((s: RootState) => s.auth.user);
  const dispatch = useDispatch<any>();
  const [q, setQ] = useState("");
  const navigate = useNavigate();

  const onSearch = (e: FormEvent) => {
    e.preventDefault();
    dispatch(setQuery({ q, page: 1 }));
    dispatch(fetchProducts());
    navigate("/catalog");
  };

  return (
    <header className="navbar">
      <div className="inner container">
        <Link className="brand" to="/">ShopMate</Link>

        <form onSubmit={onSearch} style={{ flex: 1 }}>
          <input
            className="input"
            placeholder="Search products..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </form>

        <nav className="nav-actions">
          <Link to="/catalog">Catalog</Link>
          <Link to="/cart">Cart <span className="badge">{cartCount}</span></Link>
          {user ? (
            <>
              <Link to="/profile">Hi, {user.name.split(" ")[0]}</Link>
              <button className="btn" onClick={() => dispatch(logout())}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register">Register</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}