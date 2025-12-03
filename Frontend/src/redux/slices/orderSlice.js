// redux/slices/orderSlice.js - COMPLETE FIXED VERSION
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const API_URL = `${import.meta.env.VITE_BACKEND_URL}/orders`;

// Place Order
export const placeOrder = createAsyncThunk(
  "order/placeOrder",
  async (orderData, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${API_URL}/place`, orderData);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to place order"
      );
    }
  }
);

// Get User Orders
export const fetchUserOrders = createAsyncThunk(
  "order/fetchUserOrders",
  async (userId, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${API_URL}/user/${userId}`);
      return response.data.orders;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch orders"
      );
    }
  }
);

// Get Single Order by ID
export const fetchOrderById = createAsyncThunk(
  "order/fetchOrderById",
  async (orderId, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${API_URL}/${orderId}`);
      return response.data.order;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch order"
      );
    }
  }
);

// ✅ FIXED: Cancel Order
export const cancelOrder = createAsyncThunk(
  "order/cancelOrder",
  async (orderId, { rejectWithValue }) => {
    try {
      console.log("🔴 [Redux] Cancelling order with orderId:", orderId);
      
      const response = await axios.patch(`${API_URL}/${orderId}/cancel`);
      console.log("✅ [Redux] Cancel response:", response.data);
      
      return response.data.order;
    } catch (error) {
      console.error("❌ [Redux] Cancel failed:", error.response?.data);
      return rejectWithValue(
        error.response?.data?.message || "Failed to cancel order"
      );
    }
  }
);

// ✅ FIXED: Update Order Status (Admin) - WITHOUT AUTO-REFRESH
export const updateOrderStatus = createAsyncThunk(
  "order/updateOrderStatus",
  async ({ orderId, status, note }, { rejectWithValue }) => {
    try {
      console.log("🔵 [Redux] Updating status:", { orderId, status, note });
      
      const response = await axios.patch(`${API_URL}/${orderId}/status`, {
        status,
        note,
      });
      
      console.log("✅ [Redux] Update response:", response.data);
      
      // ✅ REMOVED: Don't auto-refresh here anymore
      // Let the component control when to refresh for better UX
      
      return response.data.order;
    } catch (error) {
      console.error("❌ [Redux] Update failed:", error.response?.data);
      return rejectWithValue(
        error.response?.data?.message || "Failed to update order status"
      );
    }
  }
);

// ✅ OPTIMIZED: Fetch All Orders (Admin)
export const fetchAllOrders = createAsyncThunk(
  "order/fetchAllOrders",
  async (_, { rejectWithValue }) => {
    try {
      console.log("📦 [Redux] Fetching all orders...");
      const startTime = Date.now();
      
      // ✅ Add cache buster to force fresh data
      const response = await axios.get(`${API_URL}/all?t=${Date.now()}`);
      
      const duration = Date.now() - startTime;
      console.log(`✅ [Redux] Fetched ${response.data.orders?.length || 0} orders in ${duration}ms`);
      
      return response.data.orders;
    } catch (error) {
      console.error("❌ [Redux] Fetch all orders failed:", error.response?.data);
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch all orders"
      );
    }
  }
);

const orderSlice = createSlice({
  name: "order",
  initialState: {
    orders: [],
    currentOrder: null,
    loading: false,
    error: null,
    success: false,
    placedOrderId: null,
  },
  reducers: {
    clearOrderError: (state) => {
      state.error = null;
    },
    clearOrderSuccess: (state) => {
      state.success = false;
      state.placedOrderId = null;
    },
    resetCurrentOrder: (state) => {
      state.currentOrder = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Place Order
      .addCase(placeOrder.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(placeOrder.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.placedOrderId = action.payload.orderId;
        state.currentOrder = action.payload.order;
        state.orders.unshift(action.payload.order);
      })
      .addCase(placeOrder.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.success = false;
      })

      // Fetch User Orders
      .addCase(fetchUserOrders.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUserOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.orders = action.payload;
      })
      .addCase(fetchUserOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Fetch Order By ID
      .addCase(fetchOrderById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchOrderById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentOrder = action.payload;
      })
      .addCase(fetchOrderById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Cancel Order
      .addCase(cancelOrder.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(cancelOrder.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        console.log("✅ [Redux State] Cancel Order Success - Payload:", action.payload);
        
        // ✅ Update the specific order in the list
        const index = state.orders.findIndex(
          (order) => order.orderId === action.payload.orderId
        );
        
        if (index !== -1) {
          state.orders[index] = action.payload;
          console.log("✅ [Redux State] Updated order in list at index:", index);
        }
        
        // ✅ Update current order if viewing it
        if (state.currentOrder?.orderId === action.payload.orderId) {
          state.currentOrder = action.payload;
          console.log("✅ [Redux State] Updated currentOrder");
        }
      })
      .addCase(cancelOrder.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        console.error("❌ [Redux State] Cancel Order Failed:", action.payload);
      })

      // Update Order Status
      .addCase(updateOrderStatus.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateOrderStatus.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        console.log("✅ [Redux State] Update Status Success - Payload:", action.payload);
        
        // ✅ Update the specific order in the list
        const index = state.orders.findIndex(
          (order) => order.orderId === action.payload.orderId
        );
        
        if (index !== -1) {
          state.orders[index] = action.payload;
          console.log("✅ [Redux State] Updated order in list at index:", index);
        }
        
        // ✅ Update current order if viewing it
        if (state.currentOrder?.orderId === action.payload.orderId) {
          state.currentOrder = action.payload;
          console.log("✅ [Redux State] Updated currentOrder");
        }
      })
      .addCase(updateOrderStatus.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        console.error("❌ [Redux State] Update Status Failed:", action.payload);
      })

      // Fetch All Orders (Admin)
      .addCase(fetchAllOrders.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAllOrders.fulfilled, (state, action) => {
        state.loading = false;
        // ✅ Ensure orders is always an array
        state.orders = Array.isArray(action.payload) ? action.payload : [];
        console.log("✅ [Redux State] Orders updated, count:", state.orders.length);
      })
      .addCase(fetchAllOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        // ✅ Keep orders as empty array on error
        state.orders = [];
        console.error("❌ [Redux State] Fetch all orders failed:", action.payload);
      });
  },
});

export const { clearOrderError, clearOrderSuccess, resetCurrentOrder } =
  orderSlice.actions;

export default orderSlice.reducer;