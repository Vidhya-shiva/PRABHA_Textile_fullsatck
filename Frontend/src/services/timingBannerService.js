// services/timingBannerService.js
import axios from "axios";

const API = `${import.meta.env.VITE_BACKEND_URL}/timing-banner`;

export const timingBannerService = {

  getBanner: async () => {
    const res = await axios.get(API);
    return res.data.data;
  },

  saveBanner: async (bannerData) => {
    const res = await axios.post(API, bannerData);
    return res.data.data;
  },
};
