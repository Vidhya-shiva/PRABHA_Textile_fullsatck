import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { FaStar } from "react-icons/fa";
// 👇 IMPORT REDUX ACTION
import { fetchBestSelling } from "../redux/slices/bestSellingSlice";

const PrabhaHotCol = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // 👇 GET DATA FROM REDUX (same as BestSelling component)
  const {
    items: bestSelling = [],
    loading,
    error,
  } = useSelector((state) => state.bestSelling || {});

  // 👇 FETCH BEST SELLING ON MOUNT
  useEffect(() => {
    console.log("📦 Loading best selling products for PrabhaHotCol page...");
    dispatch(fetchBestSelling());
  }, [dispatch]);

  // 👇 IMPROVED IMAGE HANDLING (same as BestSelling component)
  const getFirstImage = (product) => {
    if (!product || !product.colorImages) return null;

    const colorImages = product.colorImages;

    // If it's a Map (shouldn't happen in frontend, but just in case)
    if (colorImages instanceof Map) {
      const firstColor = Array.from(colorImages.keys())[0];
      const images = colorImages.get(firstColor);
      return images && images.length > 0 ? images[0] : null;
    }

    // If it's a plain object (most common case)
    const colorKeys = Object.keys(colorImages);
    if (colorKeys.length > 0) {
      const firstColorImages = colorImages[colorKeys[0]];
      return Array.isArray(firstColorImages) && firstColorImages.length > 0
        ? firstColorImages[0]
        : null;
    }

    return null;
  };

  // LOADING STATE
  if (loading) {
    return (
      <section className="py-12 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-4">
              Best Selling Products
            </h2>
            <div className="mt-6 flex justify-center">
              <div className="h-1 w-20 bg-blue-600 rounded"></div>
            </div>
          </div>
          <div className="min-h-[400px] flex items-center justify-center">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading best sellers...</p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // ERROR STATE
  if (error) {
    return (
      <section className="py-12 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-4">
              Best Selling Products
            </h2>
            <div className="mt-6 flex justify-center">
              <div className="h-1 w-20 bg-blue-600 rounded"></div>
            </div>
          </div>
          <div className="min-h-[400px] flex items-center justify-center">
            <div className="text-center">
              <div className="text-6xl mb-4">⚠️</div>
              <p className="text-xl text-gray-500">Failed to load best selling products</p>
              <button
                onClick={() => dispatch(fetchBestSelling())}
                className="mt-4 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition"
              >
                Try Again
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // EMPTY STATE
  if (bestSelling.length === 0) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-gray-500 bg-gray-50">
        <div className="text-center">
          <div className="text-6xl mb-4">🔥</div>
          <p className="text-xl">No best-selling products found.</p>
        </div>
      </div>
    );
  }

  return (
    <section className="py-12 bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header - Exact same as NewArrivalsPage */}
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-4">
            Best Selling Products
          </h2>
          <div className="mt-6 flex justify-center">
            <div className="h-1 w-20 bg-blue-600 rounded"></div>
          </div>
        </div>

        {/* Product Grid - Exact same layout */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {bestSelling.map((item, index) => {
            const firstImage = getFirstImage(item);

            return (
              <div
                key={item.id || index}
                className="group bg-white shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden cursor-pointer"
                onClick={() => navigate(`/product/${item.id}`)}
              >
                {/* Image Container - Exact same */}
                <div className="relative h-64 w-full bg-gray-100 overflow-hidden">
                  {firstImage ? (
                    <img
                      src={firstImage}
                      alt={item.title}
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

                  {/* Best Seller Badge - Same position as NEW badge */}
                  <div className="absolute top-3 left-3 bg-blue-600 text-white px-3 py-1 rounded-full text-xs font-bold z-10 flex items-center gap-1">
                    <FaStar className="text-xs" />
                    BEST
                  </div>

                  {/* Discount Badge - Same position */}
                  {item.discount && (
                    <div className="absolute top-3 right-3 bg-red-500 text-white px-3 py-1 rounded-full text-xs font-bold z-10">
                      {item.discount}% OFF
                    </div>
                  )}
                </div>

                {/* Details - Exact same structure */}
                <div className="p-4 h-[200px] space-y-2 flex flex-col justify-between">
                  <h3 className="text-base font-semibold text-gray-800 line-clamp-2 group-hover:text-blue-600 transition-colors py-1">
                    {item.title || "Unnamed Product"}
                  </h3>
                  <p className="text-sm text-gray-500 h-[50px] overflow-hidden">
                    {item.description || "No description available"}
                  </p>

                  <div className="flex items-baseline gap-2 mt-3">
                    <span className="text-blue-700 font-bold text-lg">
                      ₹{item.sellingPrice || item.price}
                    </span>
                    {item.discount && (
                      <span className="text-gray-400 line-through text-sm">
                        ₹{item.price}
                      </span>
                    )}
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    {item.discount && (
                      <span className="bg-red-100 text-red-700 text-xs font-medium px-2 py-1 rounded">
                        {item.discount}% OFF
                      </span>
                    )}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/product/${item.id}`);
                      }}
                      className="text-blue-600 text-sm font-medium hover:text-blue-800 transition-colors"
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

export default PrabhaHotCol;