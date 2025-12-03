import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { timingBannerService } from "../../services/timingBannerService";

const initialState = {
  banner: null,
  status: "idle",
  error: null,
};

// GET
export const fetchTimingBanner = createAsyncThunk(
  "timingBanner/fetch",
  async () => {
    return await timingBannerService.getBanner();
  }
);

// CREATE or UPDATE
export const saveTimingBanner = createAsyncThunk(
  "timingBanner/save",
  async (data) => {
    return await timingBannerService.saveBanner(data);
  }
);

const timingBannerSlice = createSlice({
  name: "timingBanner",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // fetch
      .addCase(fetchTimingBanner.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchTimingBanner.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.banner = action.payload;
      })
      .addCase(fetchTimingBanner.rejected, (state) => {
        state.status = "failed";
      })

      // save
      .addCase(saveTimingBanner.fulfilled, (state, action) => {
        state.banner = action.payload;
      });
  },
});

export default timingBannerSlice.reducer;
