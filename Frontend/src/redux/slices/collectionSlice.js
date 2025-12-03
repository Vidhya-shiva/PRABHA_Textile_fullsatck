import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const API_URL = `${import.meta.env.VITE_BACKEND_URL}/collections`;

// Fetch all collections (admin panel)
export const fetchCollections = createAsyncThunk(
  "collections/fetchCollections",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(API_URL);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to fetch collections");
    }
  }
);

// Fetch enabled collections (frontend display)
export const fetchEnabledCollections = createAsyncThunk(
  "collections/fetchEnabledCollections",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${API_URL}/enabled`);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to fetch enabled collections");
    }
  }
);

// 🆕 Fetch offer collections (enabled + offerEnabled)
export const fetchOfferCollections = createAsyncThunk(
  "collections/fetchOfferCollections",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${API_URL}/offers`);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to fetch offer collections");
    }
  }
);

// Fetch single collection by name
export const fetchCollectionByName = createAsyncThunk(
  "collections/fetchCollectionByName",
  async (name, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${API_URL}/${name}`);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to fetch collection");
    }
  }
);

// Create collection
export const createCollection = createAsyncThunk(
  "collections/createCollection",
  async (collectionData, { rejectWithValue }) => {
    try {
      const response = await axios.post(API_URL, collectionData);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to create collection");
    }
  }
);

// Update collection
export const updateCollection = createAsyncThunk(
  "collections/updateCollection",
  async ({ id, updateData }, { rejectWithValue }) => {
    try {
      const response = await axios.put(`${API_URL}/${id}`, updateData);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to update collection");
    }
  }
);

// Delete collection
export const deleteCollection = createAsyncThunk(
  "collections/deleteCollection",
  async (id, { rejectWithValue }) => {
    try {
      await axios.delete(`${API_URL}/${id}`);
      return id;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to delete collection");
    }
  }
);

// Toggle collection enabled
export const toggleCollectionEnabled = createAsyncThunk(
  "collections/toggleCollectionEnabled",
  async (id, { rejectWithValue }) => {
    try {
      const response = await axios.patch(`${API_URL}/${id}/toggle-enabled`);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to toggle collection");
    }
  }
);

// Toggle offer enabled
export const toggleOfferEnabled = createAsyncThunk(
  "collections/toggleOfferEnabled",
  async (id, { rejectWithValue }) => {
    try {
      const response = await axios.patch(`${API_URL}/${id}/toggle-offer`);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to toggle offer");
    }
  }
);

const collectionSlice = createSlice({
  name: "collections",
  initialState: {
    items: [], // All collections (for admin)
    enabledItems: [], // Enabled collections (for display)
    offerItems: [], // 🆕 Offer collections (for offers page)
    currentCollection: null,
    loading: false,
    error: null,
  },
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch all collections
      .addCase(fetchCollections.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCollections.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchCollections.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Fetch enabled collections
      .addCase(fetchEnabledCollections.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchEnabledCollections.fulfilled, (state, action) => {
        state.loading = false;
        state.enabledItems = action.payload;
      })
      .addCase(fetchEnabledCollections.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // 🆕 Fetch offer collections
      .addCase(fetchOfferCollections.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchOfferCollections.fulfilled, (state, action) => {
        state.loading = false;
        state.offerItems = action.payload;
      })
      .addCase(fetchOfferCollections.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Fetch collection by name
      .addCase(fetchCollectionByName.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCollectionByName.fulfilled, (state, action) => {
        state.loading = false;
        state.currentCollection = action.payload;
      })
      .addCase(fetchCollectionByName.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Create collection
      .addCase(createCollection.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createCollection.fulfilled, (state, action) => {
        state.loading = false;
        state.items.push(action.payload);
      })
      .addCase(createCollection.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Update collection
      .addCase(updateCollection.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateCollection.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.items.findIndex((c) => c._id === action.payload._id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
      })
      .addCase(updateCollection.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Delete collection
      .addCase(deleteCollection.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteCollection.fulfilled, (state, action) => {
        state.loading = false;
        state.items = state.items.filter((c) => c._id !== action.payload);
      })
      .addCase(deleteCollection.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Toggle collection enabled
      .addCase(toggleCollectionEnabled.fulfilled, (state, action) => {
        const index = state.items.findIndex((c) => c._id === action.payload._id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
      })

      // Toggle offer enabled
      .addCase(toggleOfferEnabled.fulfilled, (state, action) => {
        const index = state.items.findIndex((c) => c._id === action.payload._id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
      });
  },
});

export const { clearError } = collectionSlice.actions;

export default collectionSlice.reducer;