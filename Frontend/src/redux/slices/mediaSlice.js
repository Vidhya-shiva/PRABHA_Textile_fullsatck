// redux/slices/mediaSlice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import mediaService from "../../services/mediaService";

const initialState = {
  media: [],       // all items
  youtube: [],     // YouTube only
  reels: [],       // Instagram reels only
  status: "idle", // 'idle' | 'loading' | 'succeeded' | 'failed'
  error: null
};

// Load all media
export const fetchMedia = createAsyncThunk(
  "media/fetchAll",
  async (_, thunkAPI) => {
    const token = thunkAPI.getState().auth.userInfo?.token;
    return await mediaService.getAllMedia(token);
  }
);

// Create
export const addMedia = createAsyncThunk(
  "media/add",
  async ({ mediaData, token }) => {
    // This now correctly calls the fixed service function
    return await mediaService.uploadMedia(mediaData, token);
  }
);

// Update
export const updateMediaItem = createAsyncThunk(
  "media/update",
  async ({ id, mediaData, token }) => {
    return await mediaService.updateMedia(id, mediaData, token);
  }
);

// Delete
export const deleteMediaItem = createAsyncThunk(
  "media/delete",
  async ({ id, token }) => {
    await mediaService.deleteMedia(id, token);
    return id; // Return id for reducer
  }
);

// Utility: Split into YT & Reels
const splitMedia = (state) => {
  state.youtube = state.media.filter((item) => item.type === "YouTube");
  state.reels = state.media.filter((item) => item.type === "Instagram Reels");
};

const mediaSlice = createSlice({
  name: "media",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // FETCH
      .addCase(fetchMedia.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchMedia.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.media = Array.isArray(action.payload) ? action.payload : [];
        splitMedia(state);
      })
      .addCase(fetchMedia.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message;
        state.media = [];
        state.youtube = [];
        state.reels = [];
      })

      // CREATE
      .addCase(addMedia.fulfilled, (state, action) => {
        state.media.push(action.payload);
        splitMedia(state);
      })
      .addCase(addMedia.rejected, (state, action) => {
        state.error = action.error.message;
      })

      // UPDATE
      .addCase(updateMediaItem.fulfilled, (state, action) => {
        const updated = action.payload;
        state.media = state.media.map((item) =>
          item._id === updated._id ? updated : item
        );
        splitMedia(state);
      })
      .addCase(updateMediaItem.rejected, (state, action) => {
        state.error = action.error.message;
      })

      // DELETE
      .addCase(deleteMediaItem.fulfilled, (state, action) => {
        const id = action.payload;
        state.media = state.media.filter((item) => item._id !== id);
        splitMedia(state);
      })
      .addCase(deleteMediaItem.rejected, (state, action) => {
        state.error = action.error.message;
      });
  },
});

export default mediaSlice.reducer;