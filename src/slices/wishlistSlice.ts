import { createSlice, PayloadAction } from "@reduxjs/toolkit";

const LS_KEY = "wishlist";

function load(): string[] {
  try { return JSON.parse(localStorage.getItem(LS_KEY) || "[]"); } catch { return []; }
}
function save(ids: string[]) { localStorage.setItem(LS_KEY, JSON.stringify(ids)); }

type State = { ids: string[] };
const initialState: State = { ids: load() };

const slice = createSlice({
  name: "wishlist",
  initialState,
  reducers: {
    toggleWishlist(state, action: PayloadAction<string>) {
      const id = action.payload;
      if (state.ids.includes(id)) state.ids = state.ids.filter((x) => x !== id);
      else state.ids.push(id);
      save(state.ids);
    }
  }
});

export const { toggleWishlist } = slice.actions;
export default slice.reducer;