// redux/slices/bestSellingSlice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

// ✅ Define base API URL
const API_BASE_URL = `${import.meta.env.VITE_BACKEND_URL}`;
const BESTSELLING_API_URL = `${API_BASE_URL}/bestselling`;

// ========================================
// 📡 ASYNC THUNKS (API Calls)
// ========================================

// 1️⃣ Fetch all best selling products
export const fetchBestSelling = createAsyncThunk(
  "bestSelling/fetchBestSelling",
  async (_, { rejectWithValue }) => {
    try {
      console.log("📡 Fetching best selling products...");
      const response = await axios.get(BESTSELLING_API_URL);
      console.log("✅ Best selling fetched:", response.data);
      return response.data;
    } catch (error) {
      console.error("❌ Fetch best selling error:", error);
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// 2️⃣ Add product to best selling
export const addToBestSelling = createAsyncThunk(
  "bestSelling/addToBestSelling",
  async (productId, { rejectWithValue }) => {
    try {
      console.log("➕ Adding to best selling:", productId);
      const response = await axios.post(BESTSELLING_API_URL, { productId });
      console.log("✅ Added to best selling:", response.data);
      return response.data;
    } catch (error) {
      console.error("❌ Add to best selling error:", error);
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// 3️⃣ Remove product from best selling
export const removeFromBestSelling = createAsyncThunk(
  "bestSelling/removeFromBestSelling",
  async (productId, { rejectWithValue }) => {
    try {
      console.log("🗑️ Removing from best selling:", productId);
      const response = await axios.delete(`${BESTSELLING_API_URL}/${productId}`);
      console.log("✅ Removed from best selling:", response.data);
      return { ...response.data, productId };
    } catch (error) {
      console.error("❌ Remove from best selling error:", error);
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// 4️⃣ Toggle best selling status
export const toggleBestSellingStatus = createAsyncThunk(
  "bestSelling/toggleBestSellingStatus",
  async (productId, { rejectWithValue }) => {
    try {
      console.log("🔄 Toggling best selling status:", productId);
      const response = await axios.patch(`${BESTSELLING_API_URL}/${productId}/toggle`);
      console.log("✅ Status toggled:", response.data);
      return { ...response.data, productId };
    } catch (error) {
      console.error("❌ Toggle status error:", error);
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// 5️⃣ Update best selling order
export const updateBestSellingOrder = createAsyncThunk(
  "bestSelling/updateBestSellingOrder",
  async (items, { rejectWithValue }) => {
    try {
      console.log("📊 Updating best selling order:", items);
      const response = await axios.put(`${BESTSELLING_API_URL}/reorder`, { items });
      console.log("✅ Order updated:", response.data);
      return response.data;
    } catch (error) {
      console.error("❌ Update order error:", error);
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// 6️⃣ Clear all best selling
export const clearAllBestSelling = createAsyncThunk(
  "bestSelling/clearAllBestSelling",
  async (_, { rejectWithValue }) => {
    try {
      console.log("🧹 Clearing all best selling...");
      const response = await axios.delete(`${BESTSELLING_API_URL}/clear/all`);
      console.log("✅ All cleared:", response.data);
      return response.data;
    } catch (error) {
      console.error("❌ Clear all error:", error);
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// 7️⃣ Sync best selling with products
export const syncBestSelling = createAsyncThunk(
  "bestSelling/syncBestSelling",
  async (_, { rejectWithValue }) => {
    try {
      console.log("🔄 Syncing best selling...");
      const response = await axios.post(`${BESTSELLING_API_URL}/sync`);
      console.log("✅ Synced:", response.data);
      return response.data;
    } catch (error) {
      console.error("❌ Sync error:", error);
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// ========================================
// 📦 SLICE
// ========================================

const bestSellingSlice = createSlice({
  name: "bestSelling",
  initialState: {
    items: [], // Array of best selling products
    loading: false,
    error: null,
    success: false,
    count: 0,
  },
  reducers: {
    // Clear error
    clearError: (state) => {
      state.error = null;
    },
    // Clear success message
    clearSuccess: (state) => {
      state.success = false;
    },
    // Reset best selling state
    resetBestSelling: (state) => {
      state.items = [];
      state.error = null;
      state.success = false;
      state.count = 0;
    },
  },
  extraReducers: (builder) => {
    // ========================================
    // FETCH BEST SELLING
    // ========================================
    builder
      .addCase(fetchBestSelling.pending, (state) => {
        console.log("⏳ Redux: fetchBestSelling pending");
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBestSelling.fulfilled, (state, action) => {
        console.log("✅ Redux: fetchBestSelling fulfilled", action.payload);
        state.loading = false;
        state.items = action.payload.products || [];
        state.count = action.payload.count || 0;
        state.error = null;
      })
      .addCase(fetchBestSelling.rejected, (state, action) => {
        console.error("❌ Redux: fetchBestSelling rejected", action.payload);
        state.loading = false;
        state.error = action.payload;
      });

    // ========================================
    // ADD TO BEST SELLING
    // ========================================
    builder
      .addCase(addToBestSelling.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(addToBestSelling.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.items.push(action.payload.product);
        state.count = state.items.length;
        state.error = null;
      })
      .addCase(addToBestSelling.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.success = false;
      });

    // ========================================
    // REMOVE FROM BEST SELLING
    // ========================================
    builder
      .addCase(removeFromBestSelling.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(removeFromBestSelling.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.items = state.items.filter(
          (item) => item.id !== action.payload.productId
        );
        state.count = state.items.length;
        state.error = null;
      })
      .addCase(removeFromBestSelling.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // ========================================
    // TOGGLE STATUS
    // ========================================
    builder
      .addCase(toggleBestSellingStatus.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(toggleBestSellingStatus.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        const index = state.items.findIndex(
          (item) => item.id === action.payload.productId
        );
        if (index !== -1) {
          state.items[index].isActive = action.payload.isActive;
        }
        state.error = null;
      })
      .addCase(toggleBestSellingStatus.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // ========================================
    // UPDATE ORDER
    // ========================================
    builder
      .addCase(updateBestSellingOrder.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateBestSellingOrder.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.error = null;
      })
      .addCase(updateBestSellingOrder.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // ========================================
    // CLEAR ALL
    // ========================================
    builder
      .addCase(clearAllBestSelling.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(clearAllBestSelling.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.items = [];
        state.count = 0;
        state.error = null;
      })
      .addCase(clearAllBestSelling.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // ========================================
    // SYNC
    // ========================================
    builder
      .addCase(syncBestSelling.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(syncBestSelling.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.error = null;
      })
      .addCase(syncBestSelling.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearError, clearSuccess, resetBestSelling } = bestSellingSlice.actions;
export default bestSellingSlice.reducer;