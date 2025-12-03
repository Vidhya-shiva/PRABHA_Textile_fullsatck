// redux/slices/productSlice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

// ✅ NEW: Define base API URL for clarity
const API_BASE_URL = `${import.meta.env.VITE_BACKEND_URL}`;
const PRODUCT_API_URL = `${API_BASE_URL}/products`;
const SEARCH_API_URL = `${API_BASE_URL}/search`; // Specific endpoint for smart search

// ========================================
// 📹 ASYNC THUNKS (API Calls)
// ========================================

// 1️⃣ Fetch all products
export const fetchProducts = createAsyncThunk(
  "products/fetchProducts",
  async (filters = {}, { rejectWithValue }) => {
    try {
      const queryParams = new URLSearchParams(filters).toString();
      const response = await axios.get(`${PRODUCT_API_URL}?${queryParams}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// 2️⃣ Fetch single product by ID
export const fetchProductById = createAsyncThunk(
  "products/fetchProductById",
  async (id, { rejectWithValue }) => {
    try {
      console.log("📡 API Call: Fetching product with ID:", id);
      const response = await axios.get(`${PRODUCT_API_URL}/${id}`);
      console.log("✅ API Response:", response.data);
      return response.data.product;
    } catch (error) {
      console.error("❌ API Error:", error.response?.data || error.message);
      return rejectWithValue(error.response?.data || { message: error.message });
    }
  }
);

// 3️⃣ Create new product
export const createProduct = createAsyncThunk(
  "products/createProduct",
  async (productData, { rejectWithValue }) => {
    try {
      const response = await axios.post(PRODUCT_API_URL, productData);
      return response.data.product;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// 4️⃣ Update product
export const updateProduct = createAsyncThunk(
  "products/updateProduct",
  async ({ id, productData }, { rejectWithValue }) => {
    try {
      const response = await axios.put(`${PRODUCT_API_URL}/${id}`, productData);
      return response.data.product;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// 5️⃣ Delete product (soft delete)
export const deleteProduct = createAsyncThunk(
  "products/deleteProduct",
  async (id, { rejectWithValue }) => {
    try {
      const response = await axios.delete(`${PRODUCT_API_URL}/${id}`);
      return response.data.product;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// 6️⃣ Permanently delete product
export const permanentlyDeleteProduct = createAsyncThunk(
  "products/permanentlyDeleteProduct",
  async (id, { rejectWithValue }) => {
    try {
      await axios.delete(`${PRODUCT_API_URL}/${id}/permanent`);
      return id;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// 7️⃣ Fetch products by collection
export const fetchProductsByCollection = createAsyncThunk(
  "products/fetchProductsByCollection",
  async (collection, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${PRODUCT_API_URL}/collection/${collection}`);
      return response.data.products;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// 8️⃣ Search products (old search)
export const searchProducts = createAsyncThunk(
  "products/searchProducts",
  async (query, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${PRODUCT_API_URL}/search/query?query=${query}`);
      return response.data.products;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// ✅ NEW: Smart Search (Product ID / Title / Collection)
export const smartSearch = createAsyncThunk(
  "products/smartSearch",
  async (query, { rejectWithValue }) => {
    try {
      console.log("🔍 Smart Search Query:", query);
      // Use the dedicated search API endpoint
      const response = await axios.get(`${SEARCH_API_URL}?q=${encodeURIComponent(query)}`);
      console.log("✅ Smart Search Results:", response.data);
      return response.data;
    } catch (error) {
      console.error("❌ Smart Search Error:", error.response?.data || error.message);
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// 9️⃣ Fetch new arrivals
export const fetchNewArrivals = createAsyncThunk(
  "products/fetchNewArrivals",
  async (limit = 20, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${PRODUCT_API_URL}/newarrivals/all?limit=${limit}`);
      return response.data.products;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// 🔟 Fetch products by price range
export const fetchProductsByPriceRange = createAsyncThunk(
  "products/fetchProductsByPriceRange",
  async ({ min, max }, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${PRODUCT_API_URL}/price/range?min=${min}&max=${max}`);
      return response.data.products;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// 1️⃣1️⃣ Fetch products below 499
export const fetchProductsBelow499 = createAsyncThunk(
  "products/fetchProductsBelow499",
  async ({ limit = 50, skip = 0 } = {}, { rejectWithValue }) => {
    try {
      console.log("🔍 Fetching products below ₹499");
      const response = await axios.get(`${PRODUCT_API_URL}/below499?limit=${limit}&skip=${skip}`);
      console.log("✅ Products below 499 fetched:", response.data);
      return response.data.products;
    } catch (error) {
      console.error("❌ Error fetching products below 499:", error);
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// 1️⃣2️⃣ Update stock quantity
export const updateStockQuantity = createAsyncThunk(
  "products/updateStockQuantity",
  async ({ id, size, color, quantity }, { rejectWithValue }) => {
    try {
      const response = await axios.patch(`${PRODUCT_API_URL}/${id}/stock`, {
        size,
        color,
        quantity,
      });
      return response.data.product;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// ========================================
// 📹 SLICE
// ========================================

const productSlice = createSlice({
  name: "products",
  initialState: {
    items: [], // All products
    currentProduct: null, // Single product details
    // ✅ NEW: State for smart search results
    searchResults: null,
    totalCount: 0, // Total products count
    loading: false,
    error: null,
    success: false,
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
    // Clear current product
    clearCurrentProduct: (state) => {
      state.currentProduct = null;
      state.error = null;
      state.loading = false;
    },
    // ✅ NEW: Clear search results
    clearSearchResults: (state) => {
      state.searchResults = null;
    },
  },
  extraReducers: (builder) => {
    // ========================================
    // FETCH ALL PRODUCTS
    // ========================================
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.products || [];
        state.totalCount = action.payload.totalCount || 0;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // ========================================
    // FETCH SINGLE PRODUCT
    // ========================================
    builder
      .addCase(fetchProductById.pending, (state) => {
        console.log("⏳ Redux: fetchProductById pending");
        state.loading = true;
        state.error = null;
        state.currentProduct = null; // Clear previous product
      })
      .addCase(fetchProductById.fulfilled, (state, action) => {
        console.log("✅ Redux: fetchProductById fulfilled", action.payload);
        state.loading = false;
        state.currentProduct = action.payload;
        state.error = null;
      })
      .addCase(fetchProductById.rejected, (state, action) => {
        console.error("❌ Redux: fetchProductById rejected", action.payload);
        state.loading = false;
        state.error = action.payload || { message: "Failed to fetch product" };
        state.currentProduct = null;
      });

    // ========================================
    // CREATE PRODUCT
    // ========================================
    builder
      .addCase(createProduct.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(createProduct.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.items.push(action.payload);
      })
      .addCase(createProduct.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // ========================================
    // UPDATE PRODUCT
    // ========================================
    builder
      .addCase(updateProduct.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(updateProduct.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        const index = state.items.findIndex((p) => p.id === action.payload.id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
        if (state.currentProduct?.id === action.payload.id) {
          state.currentProduct = action.payload;
        }
      })
      .addCase(updateProduct.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // ========================================
    // DELETE PRODUCT
    // ========================================
    builder
      .addCase(deleteProduct.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteProduct.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        // Update the product in items array (soft delete)
        const index = state.items.findIndex((p) => p.id === action.payload.id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
      })
      .addCase(deleteProduct.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // ========================================
    // PERMANENTLY DELETE PRODUCT
    // ========================================
    builder
      .addCase(permanentlyDeleteProduct.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(permanentlyDeleteProduct.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        // Remove product from items array
        state.items = state.items.filter((p) => p.id !== action.payload);
      })
      .addCase(permanentlyDeleteProduct.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // ========================================
    // FETCH BY COLLECTION
    // ========================================
    builder
      .addCase(fetchProductsByCollection.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProductsByCollection.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchProductsByCollection.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // ========================================
    // SEARCH PRODUCTS (OLD)
    // ========================================
    builder
      .addCase(searchProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(searchProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(searchProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // ========================================
    // ✅ NEW: SMART SEARCH
    // ========================================
    builder
      .addCase(smartSearch.pending, (state) => {
        console.log("⏳ Redux: smartSearch pending");
        state.loading = true;
        state.error = null;
      })
      .addCase(smartSearch.fulfilled, (state, action) => {
        console.log("✅ Redux: smartSearch fulfilled", action.payload);
        state.loading = false;
        state.searchResults = action.payload; // Store the smart search result
        state.error = null;
      })
      .addCase(smartSearch.rejected, (state, action) => {
        console.error("❌ Redux: smartSearch rejected", action.payload);
        state.loading = false;
        state.error = action.payload;
      });

    // ========================================
    // NEW ARRIVALS
    // ========================================
    builder
      .addCase(fetchNewArrivals.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchNewArrivals.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchNewArrivals.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // ========================================
    // PRICE RANGE
    // ========================================
    builder
      .addCase(fetchProductsByPriceRange.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProductsByPriceRange.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchProductsByPriceRange.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // ========================================
    // PRODUCTS BELOW 499
    // ========================================
    builder
      .addCase(fetchProductsBelow499.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProductsBelow499.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchProductsBelow499.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // ========================================
    // UPDATE STOCK
    // ========================================
    builder
      .addCase(updateStockQuantity.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateStockQuantity.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        const index = state.items.findIndex((p) => p.id === action.payload.id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
      })
      .addCase(updateStockQuantity.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearError, clearSuccess, clearCurrentProduct, clearSearchResults } = productSlice.actions;
export default productSlice.reducer;