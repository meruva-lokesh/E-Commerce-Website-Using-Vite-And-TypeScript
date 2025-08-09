// Seeds a default admin user into localStorage.users if it doesn't exist.
// Credentials: admin@shopmate.com / admin123
(() => {
  try {
    const raw = localStorage.getItem("users") ?? "[]";
    const users = JSON.parse(raw);
    const exists = users.some((u: any) => u.email === "admin@shopmate.com");
    if (!exists) {
      users.push({
        id: "admin-001",
        name: "Admin",
        email: "admin@shopmate.com",
        password: "admin123",
        isAdmin: true
      });
      localStorage.setItem("users", JSON.stringify(users));
      console.log("[seed] Admin user created: admin@shopmate.com / admin123");
    }
  } catch (e) {
    console.warn("[seed] Could not seed admin user", e);
  }
})();