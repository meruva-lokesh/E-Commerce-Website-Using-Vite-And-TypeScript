import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { login as apiLogin, register as apiRegister, logout as apiLogout, getSession, updateProfile } from "../api/auth";
import { User } from "../types";

type AuthState = {
  user: User | null;
  status: "idle" | "loading";
  error?: string;
};
const initialState: AuthState = { user: getSession(), status: "idle" };

export const login = createAsyncThunk("auth/login", (p: { email: string; password: string }) => apiLogin(p.email, p.password));
export const register = createAsyncThunk("auth/register", (p: { name: string; email: string; password: string }) => apiRegister(p.name, p.email, p.password));
export const logout = createAsyncThunk("auth/logout", () => apiLogout());
export const saveProfile = createAsyncThunk("auth/saveProfile", (patch: Partial<User>) => updateProfile(patch));

const slice = createSlice({
  name: "auth",
  initialState,
  reducers: {},
  extraReducers(builder) {
    builder
      .addCase(login.pending, (s) => { s.status = "loading"; s.error = undefined; })
      .addCase(login.fulfilled, (s, a) => { s.status = "idle"; s.user = a.payload; })
      .addCase(login.rejected, (s, a) => { s.status = "idle"; s.error = a.error.message; })

      .addCase(register.pending, (s) => { s.status = "loading"; s.error = undefined; })
      .addCase(register.fulfilled, (s, a) => { s.status = "idle"; s.user = a.payload; })
      .addCase(register.rejected, (s, a) => { s.status = "idle"; s.error = a.error.message; })

      .addCase(logout.fulfilled, (s) => { s.user = null; })
      .addCase(saveProfile.fulfilled, (s, a) => { s.user = a.payload; });
  }
});

export default slice.reducer;