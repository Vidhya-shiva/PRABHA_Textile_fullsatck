// redux/slices/addressSlice.js - FIXED VERSION
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const API_URL = `${import.meta.env.VITE_BACKEND_URL}/address`;

// ✅ FIXED: Get token from localStorage directly
const getAuthConfig = () => {
  const token = localStorage.getItem('token');
  
  if (!token) {
    console.error("❌ No token found in localStorage");
    throw new Error('No authentication token found. Please login again.');
  }

  console.log("🔑 Token found:", token.substring(0, 20) + "...");
  
  return {
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  };
};

// Fetch Address
export const fetchAddress = createAsyncThunk(
  "address/fetchAddress",
  async (_, { rejectWithValue }) => {
    try {
      console.log("📍 Fetching address from:", API_URL);
      const config = getAuthConfig();
      const response = await axios.get(API_URL, config);
      console.log("✅ Address fetched successfully:", response.data);
      return response.data;
    } catch (error) {
      console.error("❌ Error fetching address:", error.response?.data || error.message);
      
      if (error.response?.status === 404) {
        return null; // No address found - this is OK
      }
      
      if (error.response?.status === 401) {
        // Token is invalid - user needs to re-login
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        return rejectWithValue("Session expired. Please login again.");
      }
      
      return rejectWithValue(
        error.response?.data?.message || 
        error.message || 
        "Failed to fetch address"
      );
    }
  }
);

// Save Address
export const saveAddress = createAsyncThunk(
  "address/saveAddress",
  async (addressData, { rejectWithValue }) => {
    try {
      console.log("💾 Saving address:", addressData);
      const config = getAuthConfig();
      const response = await axios.post(API_URL, addressData, config);
      console.log("✅ Address saved successfully:", response.data);
      return response.data.address;
    } catch (error) {
      console.error("❌ Error saving address:", error.response?.data || error.message);
      
      if (error.response?.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        return rejectWithValue("Session expired. Please login again.");
      }
      
      return rejectWithValue(
        error.response?.data?.message || 
        error.message || 
        "Failed to save address"
      );
    }
  }
);

// Delete Address
export const deleteAddress = createAsyncThunk(
  "address/deleteAddress",
  async (_, { rejectWithValue }) => {
    try {
      console.log("🗑️ Deleting address");
      const config = getAuthConfig();
      await axios.delete(API_URL, config);
      console.log("✅ Address deleted successfully");
      return null;
    } catch (error) {
      console.error("❌ Error deleting address:", error.response?.data || error.message);
      
      if (error.response?.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        return rejectWithValue("Session expired. Please login again.");
      }
      
      return rejectWithValue(
        error.response?.data?.message || 
        error.message || 
        "Failed to delete address"
      );
    }
  }
);

const addressSlice = createSlice({
  name: "address",
  initialState: {
    address: null,
    loading: false,
    error: null,
    success: false,
  },
  reducers: {
    clearAddressError: (state) => {
      state.error = null;
    },
    clearAddressSuccess: (state) => {
      state.success = false;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Address
      .addCase(fetchAddress.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAddress.fulfilled, (state, action) => {
        state.loading = false;
        state.address = action.payload;
      })
      .addCase(fetchAddress.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Save Address
      .addCase(saveAddress.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(saveAddress.fulfilled, (state, action) => {
        state.loading = false;
        state.address = action.payload;
        state.success = true;
      })
      .addCase(saveAddress.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.success = false;
      })
      // Delete Address
      .addCase(deleteAddress.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteAddress.fulfilled, (state) => {
        state.loading = false;
        state.address = null;
        state.success = true;
      })
      .addCase(deleteAddress.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearAddressError, clearAddressSuccess } = addressSlice.actions;
export default addressSlice.reducer;