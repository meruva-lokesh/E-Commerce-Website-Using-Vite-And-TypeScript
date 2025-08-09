import { Order, OrderItem } from "../types";
import { delay, getLS, setLS, uid } from "./client";
import { getProduct } from "./products";

const ORDERS_KEY = "orders";

function getOrdersLS(): Order[] {
  return getLS<Order[]>(ORDERS_KEY, []);
}
function saveOrdersLS(orders: Order[]) {
  setLS(ORDERS_KEY, orders);
}

export async function createOrder(userId: string, items: { productId: string; quantity: number }[], address: Order["address"]) {
  const detailed: OrderItem[] = [];
  let subtotal = 0;
  for (const it of items) {
    const p = await getProduct(it.productId);
    detailed.push({ productId: p.id, title: p.title, price: p.price, quantity: it.quantity });
    subtotal += p.price * it.quantity;
  }
  const tax = Math.round(subtotal * 0.07);
  const total = subtotal + tax;

  const order: Order = {
    id: uid("ord"),
    userId,
    items: detailed,
    subtotal,
    tax,
    total,
    address,
    createdAt: new Date().toISOString(),
    status: "processing"
  };
  const orders = getOrdersLS();
  orders.push(order);
  saveOrdersLS(orders);
  return delay(order, 500);
}

export async function listOrders(userId: string) {
  const orders = getOrdersLS().filter((o) => o.userId === userId).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  return delay(orders);
}

export async function getOrder(orderId: string) {
  const order = getOrdersLS().find((o) => o.id === orderId);
  if (!order) throw new Error("Order not found");
  return delay(order);
}