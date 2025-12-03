// src/redux/slices/wishlistSlice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import wishlistService from "../../services/wishlistService";

const initialState = {
  items: [], // array of product ids
  status: "idle",
  error: null,
};

export const fetchWishlist = createAsyncThunk("wishlist/fetch", async () => {
  return await wishlistService.fetchWishlist();
});

export const addToWishlist = createAsyncThunk("wishlist/add", async (productId) => {
  return await wishlistService.addToWishlist(productId);
});

export const removeFromWishlist = createAsyncThunk("wishlist/remove", async (productId) => {
  return await wishlistService.removeFromWishlist(productId);
});

export const toggleWishlist = createAsyncThunk("wishlist/toggle", async (productId) => {
  return await wishlistService.toggleWishlist(productId);
});

const wishlistSlice = createSlice({
  name: "wishlist",
  initialState,
  reducers: {
    clearLocal: (state) => { state.items = []; state.status = "idle"; state.error = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchWishlist.pending, (s) => { s.status = "loading"; })
      .addCase(fetchWishlist.fulfilled, (s, a) => { s.status = "succeeded"; s.items = a.payload; })
      .addCase(fetchWishlist.rejected, (s, a) => { s.status = "failed"; s.error = a.error.message; })

      .addCase(addToWishlist.fulfilled, (s, a) => { s.items = a.payload; })
      .addCase(removeFromWishlist.fulfilled, (s, a) => { s.items = a.payload; })

      .addCase(toggleWishlist.fulfilled, (s, a) => {
        s.items = a.payload.products;
      });
  },
});

export const { clearLocal } = wishlistSlice.actions;
export default wishlistSlice.reducer;
