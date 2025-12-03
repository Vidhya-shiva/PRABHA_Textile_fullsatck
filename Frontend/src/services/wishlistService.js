// src/services/wishlistService.js
import api from "../api/api";

const WISHLIST_URL = "/wishlist";

const fetchWishlist = async () => {
  const res = await api.get(WISHLIST_URL);
  return res.data.products; // array of productIds
};

const addToWishlist = async (productId) => {
  const res = await api.post(`${WISHLIST_URL}/add`, { productId });
  return res.data.products;
};

const removeFromWishlist = async (productId) => {
  const res = await api.post(`${WISHLIST_URL}/remove`, { productId });
  return res.data.products;
};

const toggleWishlist = async (productId) => {
  const res = await api.post(`${WISHLIST_URL}/toggle`, { productId });
  return res.data; // { products, isWishlisted }
};

export default { fetchWishlist, addToWishlist, removeFromWishlist, toggleWishlist };
