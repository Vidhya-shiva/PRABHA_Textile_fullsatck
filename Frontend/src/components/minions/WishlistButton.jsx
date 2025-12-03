// src/components/WishlistButton.jsx
import React, { useEffect, useState } from "react";
import { FaHeart, FaRegHeart } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import wishlistService from "../../services/wishlistService";

const WishlistButton = ({ product, iconOnly = false }) => {
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Helper function to check if user is authenticated
  const isAuthenticated = () => {
    try {
      // Try different ways the token might be stored
      const currentUser = JSON.parse(localStorage.getItem("currentUser") || "{}");
      const token = currentUser.token || currentUser.accessToken || currentUser.authToken;
      
      // Also check if token is stored separately
      const separateToken = localStorage.getItem("token") || localStorage.getItem("authToken");
      
      return !!(token || separateToken);
    } catch (error) {
      console.error("Authentication check error:", error);
      return false;
    }
  };

  useEffect(() => {
    let mounted = true;
    const check = async () => {
      try {
        if (!isAuthenticated()) {
          setIsWishlisted(false);
          return;
        }
        const productIds = await wishlistService.fetchWishlist();
        if (mounted) setIsWishlisted(productIds.includes(product.id));
      } catch (err) {
        console.warn("Wishlist check error:", err);
      }
    };
    if (product?.id) check();
    return () => (mounted = false);
  }, [product?.id]);

  const toggleWishlist = async (e) => {
    e?.stopPropagation?.();
    try {
      if (!isAuthenticated()) {
        alert("Please login to add items to wishlist");
        navigate("/login");
        return;
      }
      if (!product?.id) return;
      setLoading(true);
      const { isWishlisted: newState } = await wishlistService.toggleWishlist(product.id);
      setIsWishlisted(Boolean(newState));
      window.dispatchEvent(new Event("wishlistUpdated"));
    } catch (err) {
      console.error("toggle wishlist error", err);
      // Check if it's an authentication error
      if (err.response?.status === 401) {
        alert("Your session has expired. Please login again.");
        navigate("/login");
      }
    } finally {
      setLoading(false);
    }
  };

  if (iconOnly) {
    return (
      <button 
        disabled={loading} 
        onClick={toggleWishlist} 
        className="bg-white/80 backdrop-blur-sm rounded-full p-2 sm:p-3 shadow-md hover:scale-110 transition-all" 
        title={isWishlisted ? "Remove from Wishlist" : "Add to Wishlist"}
      >
        {isWishlisted ? <FaHeart className="text-pink-500 text-lg sm:text-2xl" /> : <FaRegHeart className="text-gray-700 text-lg sm:text-2xl" />}
      </button>
    );
  }

  return (
    <button 
      disabled={loading} 
      onClick={toggleWishlist} 
      className={`flex items-center gap-2 px-3 py-2 rounded-xl border font-medium transition-all duration-300 shadow-sm ${
        isWishlisted ? "text-pink-600 border-pink-300 bg-pink-50" : "text-gray-900 border-gray-300 bg-white hover:border-pink-400"
      }`}
    >
      {isWishlisted ? <FaHeart className="text-pink-500" /> : <FaRegHeart className="text-gray-800" />}
      <span>{isWishlisted ? "Wishlisted" : "Add to Wishlist"}</span>
    </button>
  );
};

export default WishlistButton;