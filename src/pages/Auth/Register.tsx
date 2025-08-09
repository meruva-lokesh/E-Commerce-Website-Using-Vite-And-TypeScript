import { FormEvent, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { register } from "../../slices/authSlice";
import { RootState } from "../../store";
import { useNavigate } from "react-router-dom";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const dispatch = useDispatch<any>();
  const { status, error } = useSelector((s: RootState) => s.auth);
  const navigate = useNavigate();

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await dispatch(register({ name, email, password })).unwrap();
      navigate("/");
    } catch {}
  };

  return (
    <form onSubmit={submit} style={{ maxWidth: 420, margin: "2rem auto" }}>
      <h2>Create Account</h2>
      <div className="space"></div>
      <label className="label">Name</label>
      <input className="input" value={name} onChange={(e) => setName(e.target.value)} required />

      <div className="space"></div>
      <label className="label">Email</label>
      <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />

      <div className="space"></div>
      <label className="label">Password</label>
      <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />

      {error && <p style={{ color: "crimson" }}>{error}</p>}
      <div className="space"></div>
      <button className="btn primary" disabled={status === "loading"}>{status === "loading" ? "Creating..." : "Register"}</button>
    </form>
  );
}