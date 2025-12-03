import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { bannerService } from "../../Services/bannerService.js";

// Fetch all
export const fetchBanners = createAsyncThunk(
  "banners/fetchAll",
  async (_, thunkAPI) => {
    try {
      return await bannerService.getBanners();
    } catch (err) {
      return thunkAPI.rejectWithValue(err.response?.data || err.message);
    }
  }
);

// Upload - ✅ FIXED: Properly refresh after upload
export const uploadBanners = createAsyncThunk(
  "banners/upload",
  async (banners, { rejectWithValue, dispatch }) => {
    try {
      console.log("📤 Uploading banners...");
      const uploaded = await bannerService.uploadBanners(banners);

      console.log("✅ Upload successful, fetching updated list...");
      // ✅ Wait for fetch to complete
      await dispatch(fetchBanners()).unwrap();
      
      // ✅ Trigger event for frontend Banner.jsx to refresh
      window.dispatchEvent(new CustomEvent('bannersUpdated', { 
        detail: { action: 'upload', timestamp: Date.now() } 
      }));

      return uploaded;
    } catch (err) {
      console.error("❌ Upload failed:", err);
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);

// Update link - ✅ FIXED: Trigger refresh event
export const updateBannerLink = createAsyncThunk(
  "banners/update",
  async ({ id, link }, thunkAPI) => {
    try {
      console.log("📝 Updating banner link:", id);
      await bannerService.updateBanner(id, link);
      
      // ✅ Trigger event for frontend to refresh
      window.dispatchEvent(new CustomEvent('bannersUpdated', { 
        detail: { action: 'update', timestamp: Date.now() } 
      }));
      
      return { id, link };
    } catch (err) {
      console.error("❌ Update failed:", err);
      return thunkAPI.rejectWithValue(err.response?.data || err.message);
    }
  }
);

// Delete - ✅ FIXED: Properly refresh after delete
export const deleteBanner = createAsyncThunk(
  "banners/delete",
  async (id, { rejectWithValue, dispatch }) => {
    try {
      console.log("🗑️ Deleting banner:", id);
      await bannerService.deleteBanner(id);
      
      console.log("✅ Delete successful, fetching updated list...");
      // ✅ Force fresh fetch after delete
      await dispatch(fetchBanners()).unwrap();
      
      // ✅ Trigger event for frontend Banner.jsx to refresh
      window.dispatchEvent(new CustomEvent('bannersUpdated', { 
        detail: { action: 'delete', timestamp: Date.now() } 
      }));
      
      return id;
    } catch (err) {
      console.error("❌ Delete failed:", err);
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);

const bannerSlice = createSlice({
  name: "banners",
  initialState: {
    items: [],
    loading: false,
    error: null,
  },

  reducers: {},

  extraReducers: (builder) => {
    builder
      // Fetch
      .addCase(fetchBanners.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchBanners.fulfilled, (state, action) => {
        state.loading = false;
        state.items = Array.isArray(action.payload) ? action.payload : [];
        console.log("✅ Banners loaded:", state.items.length);
      })
      .addCase(fetchBanners.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.items = [];
        console.error("❌ Failed to load banners:", action.payload);
      })

      // Upload
      .addCase(uploadBanners.pending, (state) => {
        state.loading = true;
      })
      .addCase(uploadBanners.fulfilled, (state) => {
        state.loading = false;
        console.log("✅ Upload complete");
      })
      .addCase(uploadBanners.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Update link
      .addCase(updateBannerLink.fulfilled, (state, action) => {
        const { id, link } = action.payload;
        const banner = state.items.find((b) => b._id === id);
        if (banner) {
          banner.link = link;
          console.log("✅ Banner link updated locally");
        }
      })

      // Delete
      .addCase(deleteBanner.pending, (state) => {
        state.loading = true;
      })
      .addCase(deleteBanner.fulfilled, (state) => {
        state.loading = false;
        console.log("✅ Delete complete");
      })
      .addCase(deleteBanner.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default bannerSlice.reducer;