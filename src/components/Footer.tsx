export default function Footer() {
  return (
    <footer style={{ marginTop: "3rem", padding: "2rem 0", color: "#6b7280" }}>
      <div className="container">
        <div>&copy; {new Date().getFullYear()} ShopMate. All rights reserved.</div>
      </div>
    </footer>
  );
}