// redux/slices/cartSlice.js - ENHANCED VERSION
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const API_BASE_URL = `${import.meta.env.VITE_BACKEND_URL}`;
const CART_API_URL = `${API_BASE_URL}/cart`;

// ========================================
// 🔹 ASYNC THUNKS (API Calls)
// ========================================

// 1️⃣ Fetch user's cart
export const fetchCart = createAsyncThunk(
  "cart/fetchCart",
  async (userId, { rejectWithValue }) => {
    try {
      console.log("🔍 Fetching cart for user:", userId);
      const response = await axios.get(`${CART_API_URL}/${userId}`);
      console.log("✅ Cart fetched:", response.data);
      return response.data.cart;
    } catch (error) {
      console.error("❌ Error fetching cart:", error.response?.data || error.message);
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// 2️⃣ Add item to cart - ENHANCED VERSION
export const addToCart = createAsyncThunk(
  "cart/addToCart",
  async ({ userId, productId, selectedSize, selectedColor, quantity, product }, { rejectWithValue }) => {
    try {
      console.log("➕ Adding to cart:", { 
        userId, 
        productId, 
        selectedSize, 
        selectedColor, 
        quantity,
        productProvided: !!product 
      });

      // Prepare the request payload
      const payload = {
        productId,
        selectedSize,
        selectedColor,
        quantity,
      };

      // If product details are provided, include them
      if (product) {
        payload.title = product.title;
        payload.price = product.sellingPrice || product.price;
        payload.originalPrice = product.price;
        payload.discount = product.discount || 0;
        payload.collection = product.collection;
        
        // Get the image for the selected variant
        const image = product.stockDetails?.[selectedSize]?.[selectedColor]?.images?.[0];
        if (image) {
          payload.image = image;
        }
      }

      console.log("📦 Payload being sent:", payload);

      const response = await axios.post(`${CART_API_URL}/${userId}/add`, payload);
      
      console.log("✅ Item added to cart:", response.data);
      return response.data.cart;
    } catch (error) {
      console.error("❌ Error adding to cart:", error.response?.data || error.message);
      console.error("❌ Full error object:", error);
      
      // Return a more detailed error
      const errorMessage = error.response?.data?.message || error.message || "Failed to add item to cart";
      return rejectWithValue({ message: errorMessage, details: error.response?.data });
    }
  }
);

// 3️⃣ Update cart item quantity
export const updateCartItem = createAsyncThunk(
  "cart/updateCartItem",
  async ({ userId, itemIndex, quantity }, { rejectWithValue }) => {
    try {
      console.log("🔄 Updating cart item:", { userId, itemIndex, quantity });
      const response = await axios.put(`${CART_API_URL}/${userId}/update/${itemIndex}`, {
        quantity,
      });
      console.log("✅ Cart item updated:", response.data);
      return response.data.cart;
    } catch (error) {
      console.error("❌ Error updating cart item:", error.response?.data || error.message);
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// 4️⃣ Remove item from cart
export const removeFromCart = createAsyncThunk(
  "cart/removeFromCart",
  async ({ userId, itemIndex }, { rejectWithValue }) => {
    try {
      console.log("🗑️ Removing from cart:", { userId, itemIndex });
      const response = await axios.delete(`${CART_API_URL}/${userId}/remove/${itemIndex}`);
      console.log("✅ Item removed from cart:", response.data);
      return response.data.cart;
    } catch (error) {
      console.error("❌ Error removing from cart:", error.response?.data || error.message);
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// 5️⃣ Clear entire cart
export const clearCart = createAsyncThunk(
  "cart/clearCart",
  async (userId, { rejectWithValue }) => {
    try {
      console.log("🧹🚨 CLEAR CART CALLED! User:", userId);
      console.trace("🔍 Call stack:");
      const response = await axios.delete(`${CART_API_URL}/${userId}/clear`);
      console.log("✅ Cart cleared:", response.data);
      return response.data.cart;
    } catch (error) {
      console.error("❌ Error clearing cart:", error.response?.data || error.message);
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// 6️⃣ Get cart item count
export const fetchCartCount = createAsyncThunk(
  "cart/fetchCartCount",
  async (userId, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${CART_API_URL}/${userId}/count`);
      return response.data.count;
    } catch (error) {
      console.error("❌ Error fetching cart count:", error.response?.data || error.message);
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// ========================================
// 🔹 SLICE
// ========================================

const cartSlice = createSlice({
  name: "cart",
  initialState: {
    cart: null,
    cartCount: 0,
    loading: false,
    error: null,
    success: false,
  },
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearSuccess: (state) => {
      state.success = false;
    },
    clearCartState: (state) => {
      state.cart = null;
      state.cartCount = 0;
      state.error = null;
      state.loading = false;
    },
  },
  extraReducers: (builder) => {
    // ========================================
    // FETCH CART
    // ========================================
    builder
      .addCase(fetchCart.pending, (state) => {
        console.log("⏳ Redux: fetchCart pending");
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCart.fulfilled, (state, action) => {
        console.log("✅ Redux: fetchCart fulfilled", action.payload);
        state.loading = false;
        state.cart = action.payload;
        state.cartCount = action.payload?.totalItems || 0;
        state.error = null;
      })
      .addCase(fetchCart.rejected, (state, action) => {
        console.error("❌ Redux: fetchCart rejected", action.payload);
        state.loading = false;
        state.error = action.payload;
      });

    // ========================================
    // ADD TO CART
    // ========================================
    builder
      .addCase(addToCart.pending, (state) => {
        console.log("⏳ Redux: addToCart pending");
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(addToCart.fulfilled, (state, action) => {
        console.log("✅ Redux: addToCart fulfilled", action.payload);
        state.loading = false;
        state.cart = action.payload;
        state.cartCount = action.payload?.totalItems || 0;
        state.success = true;
        state.error = null;
      })
      .addCase(addToCart.rejected, (state, action) => {
        console.error("❌ Redux: addToCart rejected", action.payload);
        state.loading = false;
        state.error = action.payload;
        state.success = false;
      });

    // ========================================
    // UPDATE CART ITEM
    // ========================================
    builder
      .addCase(updateCartItem.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateCartItem.fulfilled, (state, action) => {
        state.loading = false;
        state.cart = action.payload;
        state.cartCount = action.payload?.totalItems || 0;
        state.error = null;
      })
      .addCase(updateCartItem.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // ========================================
    // REMOVE FROM CART
    // ========================================
    builder
      .addCase(removeFromCart.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(removeFromCart.fulfilled, (state, action) => {
        state.loading = false;
        state.cart = action.payload;
        state.cartCount = action.payload?.totalItems || 0;
        state.error = null;
      })
      .addCase(removeFromCart.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // ========================================
    // CLEAR CART
    // ========================================
    builder
      .addCase(clearCart.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(clearCart.fulfilled, (state, action) => {
        state.loading = false;
        state.cart = action.payload;
        state.cartCount = 0;
        state.error = null;
      })
      .addCase(clearCart.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // ========================================
    // FETCH CART COUNT
    // ========================================
    builder
      .addCase(fetchCartCount.pending, (state) => {
        state.error = null;
      })
      .addCase(fetchCartCount.fulfilled, (state, action) => {
        state.cartCount = action.payload;
        state.error = null;
      })
      .addCase(fetchCartCount.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export const { clearError, clearSuccess, clearCartState } = cartSlice.actions;
export default cartSlice.reducer;