// src/redux/slices/quoteSlice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const API_BASE = `${import.meta.env.VITE_BACKEND_URL}/quotes`;

// 🔵 Fetch all quotes
export const fetchQuotes = createAsyncThunk("quotes/fetchQuotes", async () => {
  const res = await axios.get(API_BASE);
  return res.data;
});

// 🟢 Add a quote
export const addQuote = createAsyncThunk("quotes/addQuote", async (text) => {
  const res = await axios.post(API_BASE, { text });
  return res.data.quote;
});

// 🟡 Edit a quote
export const updateQuote = createAsyncThunk(
  "quotes/updateQuote",
  async ({ id, text }) => {
    const res = await axios.put(`${API_BASE}/${id}`, { text });
    return res.data.quote;
  }
);

// 🔴 Delete a quote
export const deleteQuote = createAsyncThunk(
  "quotes/deleteQuote",
  async (id) => {
    await axios.delete(`${API_BASE}/${id}`);
    return id;
  }
);

// 🚨 Clear All
export const clearAllQuotes = createAsyncThunk(
  "quotes/clearAllQuotes",
  async () => {
    await axios.delete(API_BASE);
    return [];
  }
);

const quoteSlice = createSlice({
  name: "quotes",
  initialState: {
    list: [],
    loading: false,
    error: null,
  },

  extraReducers: (builder) => {
    // FETCH
    builder.addCase(fetchQuotes.pending, (state) => {
      state.loading = true;
    });
    builder.addCase(fetchQuotes.fulfilled, (state, action) => {
      state.loading = false;
      state.list = action.payload;
    });
    builder.addCase(fetchQuotes.rejected, (state, action) => {
      state.loading = false;
      state.error = action.error.message;
    });

    // ADD
    builder.addCase(addQuote.fulfilled, (state, action) => {
      state.list.unshift(action.payload);
    });

    // UPDATE
    builder.addCase(updateQuote.fulfilled, (state, action) => {
      const index = state.list.findIndex((q) => q._id === action.payload._id);
      if (index !== -1) state.list[index] = action.payload;
    });

    // DELETE
    builder.addCase(deleteQuote.fulfilled, (state, action) => {
      state.list = state.list.filter((q) => q._id !== action.payload);
    });

    // CLEAR ALL
    builder.addCase(clearAllQuotes.fulfilled, (state) => {
      state.list = [];
    });
  },
});

export default quoteSlice.reducer;
