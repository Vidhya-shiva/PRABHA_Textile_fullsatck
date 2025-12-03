// src/components/WishlistTab.jsx - FIXED VERSION
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaTrash, FaHeart } from "react-icons/fa";
import wishlistService from "../../services/wishlistService";
import api from "../../api/api";

const WishlistTab = () => {
  const [wishlistProducts, setWishlistProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  // ✅ Function to get the first available image from product
  const getProductImage = (product) => {
    if (product.image) return product.image;
    
    if (product.stockDetails) {
      const firstSize = Object.keys(product.stockDetails)[0];
      if (firstSize) {
        const firstColor = Object.keys(product.stockDetails[firstSize])[0];
        if (firstColor && product.stockDetails[firstSize][firstColor]?.images?.[0]) {
          return product.stockDetails[firstSize][firstColor].images[0];
        }
      }
    }
    
    if (product.colorImages) {
      const firstColorImages = Object.values(product.colorImages)[0];
      if (firstColorImages?.[0]) return firstColorImages[0];
    }
    
    return "https://via.placeholder.com/400x400?text=No+Image";
  };

  // ✅ Function to fetch product details from backend
  const fetchProductDetails = async (productIds) => {
    try {
      console.log("🔍 Fetching product details for IDs:", productIds);
      
      const cleanIds = productIds.map(id => String(id).trim());
      
      const { data } = await api.post("/products/batch", { ids: cleanIds });
      
      console.log("📦 Raw backend response:", data);
      
      // ✅ FIX: Handle both array and object responses
      let products = [];
      
      if (Array.isArray(data)) {
        products = data;
      } else if (data && typeof data === 'object') {
        // Handle different response formats
        products = data.products || data.data || [];
      }
      
      // ✅ If no products found, return empty array (don't throw error)
      if (products.length === 0) {
        console.warn("⚠️ No products found, but this is OK - returning empty array");
        return [];
      }
      
      const formattedProducts = products.map(product => ({
        ...product,
        id: product.id || product._id?.toString()
      }));
      
      console.log(`✅ Received ${formattedProducts.length} products from backend`);
      return formattedProducts;
    } catch (err) {
      console.error("❌ Failed to fetch product details:", err);
      
      // ✅ FIX: If 404, return empty array instead of throwing error
      if (err.response?.status === 404) {
        console.warn("⚠️ Products not found (404), returning empty array");
        return [];
      }
      
      // For other errors, throw
      throw new Error(err.response?.data?.message || "Failed to load products");
    }
  };

  // ✅ Function to clean invalid product IDs from wishlist
  const cleanInvalidProducts = async (validProductIds, allProductIds) => {
    const invalidIds = allProductIds.filter(id => !validProductIds.includes(id));
    
    if (invalidIds.length > 0) {
      console.log("🧹 Cleaning invalid product IDs from wishlist:", invalidIds);
      
      // Remove invalid IDs from wishlist
      for (const invalidId of invalidIds) {
        try {
          await wishlistService.removeFromWishlist(invalidId);
        } catch (err) {
          console.error("Failed to remove invalid ID:", invalidId, err);
        }
      }
      
      window.dispatchEvent(new Event("wishlistUpdated"));
    }
  };

  // ✅ Load wishlist on mount
  useEffect(() => {
    let mounted = true;
    
    const load = async () => {
      setLoading(true);
      setError(null);
      
      try {
        console.log("📋 Loading wishlist...");
        
        const productIds = await wishlistService.fetchWishlist();
        console.log("🆔 Product IDs from wishlist:", productIds);
        
        if (productIds.length === 0) {
          console.log("ℹ️ Wishlist is empty");
          if (mounted) {
            setWishlistProducts([]);
            setLoading(false);
          }
          return;
        }

        // Fetch product details
        const products = await fetchProductDetails(productIds);
        
        // ✅ Clean invalid products from wishlist
        const validProductIds = products.map(p => p.id);
        await cleanInvalidProducts(validProductIds, productIds);
        
        if (mounted) {
          setWishlistProducts(products);
          console.log(`✅ Loaded ${products.length} wishlist products`);
          
          // Show message if some products were not found
          if (products.length < productIds.length) {
            const missingCount = productIds.length - products.length;
            console.warn(`⚠️ ${missingCount} product(s) not found and removed from wishlist`);
          }
        }
      } catch (err) {
        console.error("❌ Failed to load wishlist:", err);
        if (mounted) {
          setError(err.message || "Failed to load wishlist. Please try again.");
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };
    
    load();

    // ✅ Listen for wishlist updates
    const handler = async () => {
      console.log("🔄 Wishlist updated, reloading...");
      try {
        const productIds = await wishlistService.fetchWishlist();
        
        if (productIds.length === 0) {
          if (mounted) setWishlistProducts([]);
          return;
        }

        const products = await fetchProductDetails(productIds);
        
        // Clean invalid products
        const validProductIds = products.map(p => p.id);
        await cleanInvalidProducts(validProductIds, productIds);
        
        if (mounted) setWishlistProducts(products);
      } catch (err) {
        console.error("❌ Failed to reload wishlist:", err);
      }
    };

    window.addEventListener("wishlistUpdated", handler);
    
    return () => { 
      mounted = false; 
      window.removeEventListener("wishlistUpdated", handler); 
    };
  }, []);

  // ✅ Remove item from wishlist
  const removeItem = async (productId) => {
    try {
      console.log("🗑️ Removing product from wishlist:", productId);
      await wishlistService.removeFromWishlist(productId);
      
      setWishlistProducts(prev => prev.filter(p => p.id !== productId));
      window.dispatchEvent(new Event("wishlistUpdated"));
      
      console.log("✅ Product removed successfully");
    } catch (err) {
      console.error("❌ Remove failed:", err);
      setError("Failed to remove item from wishlist. Please try again.");
    }
  };

  // ✅ Loading State
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg">Loading your wishlist...</p>
        </div>
      </div>
    );
  }
  
  // ✅ Error State
  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-8 flex items-center justify-center">
        <div className="max-w-md w-full">
          <div className="bg-white rounded-xl shadow-lg p-8 text-center">
            <div className="text-6xl mb-4">❌</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Oops! Something went wrong</h2>
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
              <p className="font-medium">{error}</p>
            </div>
            <div className="flex gap-3 justify-center">
              <button 
                onClick={() => window.location.reload()} 
                className="px-6 py-2 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors"
              >
                Try Again
              </button>
              <button 
                onClick={() => navigate("/")} 
                className="px-6 py-2 bg-gray-200 text-gray-700 font-medium rounded-lg hover:bg-gray-300 transition-colors"
              >
                Go Home
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ✅ Main Wishlist Display
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-10 text-center">
          <div className="flex items-center justify-center gap-3 mb-2">
            <FaHeart className="text-pink-500 text-3xl md:text-4xl" />
            <h1 className="text-3xl md:text-4xl font-bold text-gray-800">My Wishlist</h1>
          </div>
          <p className="text-gray-600">
            {wishlistProducts.length > 0 
              ? `${wishlistProducts.length} ${wishlistProducts.length === 1 ? 'item' : 'items'} saved for later`
              : "Your favorite items saved for later"
            }
          </p>
        </div>

        {/* Empty State */}
        {wishlistProducts.length === 0 ? (
          <div className="bg-white rounded-xl shadow-lg p-12 text-center">
            <div className="text-6xl mb-4">💝</div>
            <h3 className="text-2xl font-semibold text-gray-700 mb-2">Your wishlist is empty</h3>
            <p className="text-gray-500 mb-6">Save your favorite items by clicking the heart icon on any product</p>
            <button 
              onClick={() => navigate("/")} 
              className="px-8 py-3 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors shadow-md hover:shadow-lg"
            >
              Start Shopping
            </button>
          </div>
        ) : (
          /* Products Grid */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {wishlistProducts.map(product => (
              <div 
                key={product.id || product._id} 
                className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-200 transition-all duration-300 hover:shadow-xl hover:-translate-y-2 group"
              >
                {/* Product Image */}
                <div className="relative overflow-hidden">
                  <img 
                    src={getProductImage(product)} 
                    alt={product.title || "Product"} 
                    className="w-full h-56 object-cover transition-transform duration-300 group-hover:scale-110" 
                  />
                  
                  {/* Remove Button */}
                  <div className="absolute top-3 right-3 bg-white rounded-full p-2 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <button 
                      onClick={() => removeItem(product.id)} 
                      className="text-red-500 hover:text-red-700 transition-colors" 
                      aria-label="Remove from wishlist"
                      title="Remove from wishlist"
                    >
                      <FaTrash size={16} />
                    </button>
                  </div>
                  
                  {/* Discount Badge */}
                  {product.discount && product.discount > 0 && (
                    <div className="absolute top-3 left-3 bg-red-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-md">
                      {product.discount}% OFF
                    </div>
                  )}
                </div>

                {/* Product Details */}
                <div className="p-5">
                  <h2 className="font-bold text-lg text-gray-800 mb-2 line-clamp-2 min-h-[56px]">
                    {product.title || "Unnamed Product"}
                  </h2>
                  
                  <p className="text-gray-600 text-sm mb-4 line-clamp-2 min-h-[40px]">
                    {product.description || "Premium quality product with excellent features and durability."}
                  </p>
                  
                  {/* Price */}
                  <div className="flex items-center mb-4">
                    <span className="text-xl font-bold text-indigo-700">
                      ₹{product.sellingPrice || product.price || 0}
                    </span>
                    {product.originalPrice && product.originalPrice !== product.sellingPrice && (
                      <span className="ml-2 text-gray-500 line-through text-sm">
                        ₹{product.originalPrice}
                      </span>
                    )}
                  </div>
                  
                  {/* Action Button */}
                  <button 
                    onClick={() => navigate(`/product/${product.id}`)} 
                    className="w-full px-4 py-2 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors shadow-md hover:shadow-lg"
                  >
                    View Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default WishlistTab;