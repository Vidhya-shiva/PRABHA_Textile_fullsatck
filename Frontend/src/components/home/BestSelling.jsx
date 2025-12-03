import React, { useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { FaChevronLeft, FaChevronRight, FaStar } from "react-icons/fa";
// 👇 IMPORT REDUX ACTION
import { fetchBestSelling } from "../../redux/slices/bestSellingSlice";

const BestSelling = () => {
  const scrollRef = useRef(null);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // 👇 GET DATA FROM REDUX
  const {
    items: bestSellingItems = [],
    loading,
    error,
  } = useSelector((state) => state.bestSelling || {});

  // 👇 FETCH BEST SELLING ON MOUNT
  useEffect(() => {
    console.log("📦 Loading best selling products for customers...");
    dispatch(fetchBestSelling());
  }, [dispatch]);

  // Scroll controls
  const scrollLeft = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: -300, behavior: "smooth" });
    }
  };

  const scrollRight = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: 300, behavior: "smooth" });
    }
  };

  // LOADING STATE
  if (loading) {
    return (
      <div className="relative h-flex bg-white px-6 sm:px-10 md:px-20 py-16">
        <div className="top-0 z-10 bg-white flex justify-between items-center mb-8 py-4">
          <h2 className="text-lg sm:text-4xl tracking-[0.15em] text-gray-900 font-medium uppercase">
            BEST SELLING
          </h2>
        </div>
        <div className="min-h-[200px] flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-800 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading best sellers...</p>
          </div>
        </div>
      </div>
    );
  }

  // ERROR STATE
  if (error) {
    return (
      <div className="relative h-flex bg-white px-6 sm:px-10 md:px-20 py-16">
        <div className="top-0 z-10 bg-white flex justify-between items-center mb-8 py-4">
          <h2 className="text-lg sm:text-4xl tracking-[0.15em] text-gray-900 font-medium uppercase">
            BEST SELLING
          </h2>
        </div>
        <div className="min-h-[200px] flex items-center justify-center text-gray-500">
          <p>Failed to load best selling products.</p>
        </div>
      </div>
    );
  }

  // EMPTY STATE
  if (bestSellingItems.length === 0) {
    return (
      <div className="relative h-flex bg-white px-6 sm:px-10 md:px-20 py-16">
        <div className="top-0 z-10 bg-white flex justify-between items-center mb-8 py-4">
          <h2 className="text-lg sm:text-4xl tracking-[0.15em] text-gray-900 font-medium uppercase">
            BEST SELLING
          </h2>
          <button className="text-sm text-gray-600 hover:text-gray-800 transition-colors duration-300 underline underline-offset-4">
            VIEW ALL
          </button>
        </div>
        <div className="min-h-[200px] flex items-center justify-center text-gray-500">
          <p>No best-selling products found.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-flex bg-white px-6 sm:px-10 md:px-20 py-16">
      {/* Fixed Header */}
      <div className="bg-white flex justify-between items-center mb-8 py-4">
        <h2 className="text-lg sm:text-4xl tracking-[0.15em] text-gray-900 font-medium uppercase">
          BEST SELLING
        </h2>
        <button
          onClick={() => navigate("/prabhaHotCollection")}
          className="text-sm text-gray-600 hover:text-gray-800 transition-colors duration-300 underline underline-offset-4 cursor-pointer"
        >
          VIEW ALL
        </button>
      </div>

      {/* Slider Container */}
      <div className="relative flex items-center">
        {/* Left Button */}
        <button
          onClick={scrollLeft}
          className="absolute left-0 bg-gray-800 shadow-md hover:bg-gray-600 p-2 rounded-full z-20 transform -translate-y-1/2 top-1/2"
          aria-label="Scroll Left"
        >
          <FaChevronLeft className="text-white" />
        </button>

        {/* Horizontal Scroll Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-6 px-10">
          {bestSellingItems.map((item, index) => {
            // 👇 IMPROVED IMAGE HANDLING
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

            const firstImage = getFirstImage(item);

            return (
              <div
                key={item.id || index}
                className="group bg-white shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden cursor-pointer"
                onClick={() => navigate(`/product/${item.id}`)}
              >
                {/* Image Container */}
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

                  {/* Best Seller Badge */}
                  <div className="absolute top-3 left-3 bg-blue-600 text-white px-3 py-1 rounded-full text-xs font-bold z-10 flex items-center gap-1">
                    <FaStar className="text-xs" />
                    BEST
                  </div>

                  {/* Discount Badge */}
                  {item.discount && (
                    <div className="absolute top-3 right-3 bg-red-500 text-white px-3 py-1 rounded-full text-xs font-bold z-10">
                      {item.discount}% OFF
                    </div>
                  )}
                </div>

                {/* Details */}
                <div className="p-4 h-[200px] space-y-2 flex flex-col justify-between">
                  <h3 className="text-base font-semibold text-gray-800 line-clamp-2 group-hover:text-blue-600 transition-colors py-1">
                    {item.title || "Unnamed Product"}
                  </h3>
                  <p className="text-sm text-gray-500 h-[50px] overflow-hidden line-clamp-2">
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

        {/* Right Button */}
        <button
          onClick={scrollRight}
          className="absolute right-0 bg-gray-800 shadow-md hover:bg-gray-600 p-2 rounded-full z-20 transform -translate-y-1/2 top-1/2"
          aria-label="Scroll Right"
        >
          <FaChevronRight className="text-white" />
        </button>
      </div>
    </div>
  );
};

export default BestSelling;