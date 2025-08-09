import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { createOrder, getOrder, listOrders } from "../api/orders";
import { Address, Order } from "../types";
import { RootState } from "../store";
import { clearCart } from "./cartSlice";

type State = {
  items: Order[];
  current?: Order;
  status: "idle" | "loading";
  error?: string;
};

const initialState: State = { items: [], status: "idle" };

export const fetchOrders = createAsyncThunk("orders/list", (userId: string) => listOrders(userId));
export const fetchOrder = createAsyncThunk("orders/get", (orderId: string) => getOrder(orderId));
export const placeOrder = createAsyncThunk(
  "orders/create",
  async (p: { userId: string; cart: { productId: string; quantity: number }[]; address: Address }, { dispatch }) => {
    const ord = await createOrder(p.userId, p.cart, p.address);
    dispatch(clearCart());
    return ord;
  }
);

const slice = createSlice({
  name: "orders",
  initialState,
  reducers: {},
  extraReducers(builder) {
    builder
      .addCase(fetchOrders.pending, (s) => { s.status = "loading"; s.error = undefined; })
      .addCase(fetchOrders.fulfilled, (s, a) => { s.status = "idle"; s.items = a.payload; })
      .addCase(fetchOrders.rejected, (s, a) => { s.status = "idle"; s.error = a.error.message; })

      .addCase(fetchOrder.fulfilled, (s, a) => { s.current = a.payload; })

      .addCase(placeOrder.pending, (s) => { s.status = "loading"; s.error = undefined; })
      .addCase(placeOrder.fulfilled, (s, a) => { s.status = "idle"; s.current = a.payload; })
      .addCase(placeOrder.rejected, (s, a) => { s.status = "idle"; s.error = a.error.message; });
  }
});

export default slice.reducer;

export const selectOrders = (s: RootState) => (s.orders as State).items;