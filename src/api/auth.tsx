import { User } from "../types";
import { delay, getLS, setLS, uid } from "./client";

type StoredUser = User & { password: string };

const USERS_KEY = "users";
const SESSION_KEY = "auth_user";

function getUsers(): StoredUser[] {
  return getLS<StoredUser[]>(USERS_KEY, []);
}
function saveUsers(users: StoredUser[]) {
  setLS(USERS_KEY, users);
}

export async function register(name: string, email: string, password: string) {
  const users = getUsers();
  if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
    throw new Error("Email already registered");
  }
  const user: StoredUser = { id: uid("usr"), name, email, password, isAdmin: false, addresses: [] };
  users.push(user);
  saveUsers(users);
  const { password: _pwd, ...safe } = user;
  setLS(SESSION_KEY, safe);
  return delay(safe);
}

export async function login(email: string, password: string) {
  const users = getUsers();
  const user = users.find((u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
  if (!user) throw new Error("Invalid credentials");
  const { password: _pwd, ...safe } = user;
  setLS(SESSION_KEY, safe);
  return delay(safe);
}

export async function logout() {
  localStorage.removeItem(SESSION_KEY);
  return delay(true);
}

export function getSession(): User | null {
  return getLS<User | null>(SESSION_KEY, null);
}

export async function updateProfile(patch: Partial<User>) {
  const session = getSession();
  if (!session) throw new Error("Not authenticated");
  const users = getUsers();
  const idx = users.findIndex((u) => u.id === session.id);
  if (idx === -1) throw new Error("User not found");
  const updated = { ...users[idx], ...patch };
  users[idx] = { ...updated, password: users[idx].password };
  saveUsers(users);
  const { password: _pwd, ...safe } = updated;
  setLS("auth_user", safe);
  return delay(safe);
}