import React, { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { FaHeart, FaRegHeart } from "react-icons/fa";
import { fetchNewArrivals } from "../redux/slices/productSlice";

const NewArrivalsPage = () => {
  const [wishlist, setWishlist] = useState([]);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // ✅ GET NEW ARRIVALS FROM REDUX
  const { items: newArrivals = [], loading, error } = useSelector(
    (state) => state.products || {}
  );

  // ✅ OPTIMIZED: Fetch new arrivals from API on mount only
  useEffect(() => {
    if (newArrivals.length === 0) {
      dispatch(fetchNewArrivals(50));
    }
  }, [dispatch, newArrivals.length]);

  // ✅ Load wishlist from localStorage once
  useEffect(() => {
    const savedWishlist = JSON.parse(localStorage.getItem("wishlist")) || [];
    setWishlist(savedWishlist);
  }, []);

  // ✅ OPTIMIZED: Memoize wishlist check
  const wishlistIds = useMemo(() => new Set(wishlist.map(item => item.id)), [wishlist]);
  const isInWishlist = (productId) => wishlistIds.has(productId);

  const toggleWishlist = (product) => {
    const updated = isInWishlist(product.id)
      ? wishlist.filter(item => item.id !== product.id)
      : [...wishlist, product];

    setWishlist(updated);
    localStorage.setItem("wishlist", JSON.stringify(updated));
    window.dispatchEvent(new Event('wishlistUpdated'));
  };

  const addToCart = (product, e) => {
    e.stopPropagation();
    
    const savedCart = JSON.parse(localStorage.getItem("cart")) || [];
    const existingItem = savedCart.find(item => item.id === product.id);
    
    const updatedCart = existingItem
      ? savedCart.map(item => 
          item.id === product.id 
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      : [...savedCart, { ...product, quantity: 1 }];
    
    localStorage.setItem("cart", JSON.stringify(updatedCart));
    window.dispatchEvent(new Event('cartUpdated'));
    
    // Show notification
    const notification = document.createElement('div');
    notification.className = 'fixed bottom-4 right-4 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg z-50';
    notification.textContent = 'Added to cart!';
    document.body.appendChild(notification);
    
    setTimeout(() => {
      if (document.body.contains(notification)) {
        document.body.removeChild(notification);
      }
    }, 2000);
  };

  // ✅ OPTIMIZED: Memoize first image extraction
  const getFirstImage = useMemo(() => {
    return (item) => {
      if (!item.colorImages || Object.keys(item.colorImages).length === 0) return null;
      const firstColor = Object.keys(item.colorImages)[0];
      return item.colorImages[firstColor]?.[0] || null;
    };
  }, []);

  // ✅ LOADING STATE - Improved UX
  if (loading && newArrivals.length === 0) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 text-lg">Loading new arrivals...</p>
          <p className="mt-2 text-gray-500 text-sm">This may take a few seconds</p>
        </div>
      </div>
    );
  }

  // ✅ ERROR STATE
  if (error) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-gray-50">
        <div className="text-center bg-white p-8 rounded-xl shadow-lg max-w-md">
          <div className="text-6xl mb-4">❌</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Error Loading Products</h2>
          <p className="text-gray-600 mb-4">
            {typeof error === 'string' ? error : error?.message || "Something went wrong"}
          </p>
          <button
            onClick={() => dispatch(fetchNewArrivals(50))}
            className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  // ✅ EMPTY STATE
  if (!loading && newArrivals.length === 0) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-gray-500 bg-gray-50">
        <div className="text-center">
          <div className="text-6xl mb-4">📦</div>
          <p className="text-xl">No new arrivals found.</p>
        </div>
      </div>
    );
  }

  return (
    <section className="py-12 bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h2 className="text-lg sm:text-4xl tracking-[0.15em] text-gray-900 font-medium uppercase mb-4">
            New Arrivals
          </h2>
          <div className="mt-6 flex justify-center">
            <div className="h-1 w-20 bg-indigo-600 rounded"></div>
          </div>
          <p className="mt-4 text-gray-600">{newArrivals.length} products available</p>
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {newArrivals.map((item) => {
            const isWishlisted = isInWishlist(item.id);
            const firstImage = getFirstImage(item);
            
            return (
              <div
                key={item.id}
                className="group bg-white shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden cursor-pointer"
                onClick={() => navigate(`/product/${item.id}`)}
              >
                {/* Image Container */}
                <div className="relative h-64 w-full bg-gray-100 overflow-hidden">
                  {firstImage ? (
                    <img
                      src={firstImage}
                      alt={item.title || "Product"}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full text-gray-400">
                      <div className="text-center">
                        <div className="text-4xl mb-2">📷</div>
                        <p className="text-sm">No Image</p>
                      </div>
                    </div>
                  )}
                  
                  {/* New Badge */}
                  <div className="absolute top-3 left-3 bg-indigo-600 text-white px-3 py-1 rounded-full text-xs font-bold z-10">
                    NEW
                  </div>
                  
                  {/* Discount Badge */}
                  {item.discount && item.discount > 0 && (
                    <div className="absolute top-3 right-3 bg-red-500 text-white px-3 py-1 rounded-full text-xs font-bold z-10">
                      {item.discount}% OFF
                    </div>
                  )}

                  {/* Wishlist Button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleWishlist(item);
                    }}
                    className="absolute bottom-3 right-3 bg-white p-2 rounded-full shadow-md hover:bg-gray-100 transition-colors z-10"
                    title={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
                  >
                    {isWishlisted ? (
                      <FaHeart className="text-red-500 text-lg" />
                    ) : (
                      <FaRegHeart className="text-gray-600 text-lg" />
                    )}
                  </button>
                </div>

                {/* Details */}
                <div className="p-4 h-[200px] space-y-2 flex flex-col justify-between">
                  <h3 className="text-base font-semibold text-gray-800 line-clamp-2 group-hover:text-indigo-600 transition-colors py-1">
                    {item.title || "Unnamed Product"}
                  </h3>
                  
                  <p className="text-sm text-gray-500 line-clamp-2">
                    {item.description || "No description available"}
                  </p>

                  <div className="flex items-baseline gap-2 mt-3">
                    <span className="text-indigo-700 font-bold text-lg">
                      ₹{item.sellingPrice || item.price}
                    </span>
                    {item.discount && item.discount > 0 && (
                      <span className="text-gray-400 line-through text-sm">
                        ₹{item.price}
                      </span>
                    )}
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                      item.stock === "In Stock" 
                        ? "bg-green-100 text-green-700" 
                        : "bg-red-100 text-red-700"
                    }`}>
                      {item.stock || "Out of Stock"}
                    </span>
                    
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/product/${item.id}`);
                      }}
                      className="text-indigo-600 text-sm font-medium hover:text-indigo-800 transition-colors"
                    >
                      View Details →
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default NewArrivalsPage;