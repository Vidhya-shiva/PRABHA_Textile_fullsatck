import React, { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchProductsByPriceRange } from "../../redux/slices/productSlice.js";

const PriceRangePage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { range } = useParams(); // Get range from URL (e.g., "501-1000")

  const { items: products, loading, error } = useSelector((state) => state.products);

  // Parse the range
  const getRangeValues = (rangeStr) => {
    if (rangeStr === "below-499") return { min: 0, max: 499, title: "Under ₹499" };
    if (rangeStr === "501-1000") return { min: 501, max: 1000, title: "₹501 - ₹1000" };
    if (rangeStr === "1001-2000") return { min: 1001, max: 2000, title: "₹1001 - ₹2000" };
    if (rangeStr === "above-2000") return { min: 2001, max: 999999, title: "Above ₹2000" };
    return { min: 0, max: 999999, title: "All Products" };
  };

  const { min, max, title } = getRangeValues(range);

  useEffect(() => {
    // Fetch products in the specified range
    dispatch(fetchProductsByPriceRange({ min, max }));
  }, [dispatch, min, max]);

  // Loading state
  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-gray-500 bg-gray-50">
        <div className="text-center">
          <div className="text-6xl mb-4">⏳</div>
          <p className="text-xl">Loading products...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-gray-500 bg-gray-50">
        <div className="text-center">
          <div className="text-6xl mb-4">❌</div>
          <p className="text-xl text-red-600">Failed to load products</p>
          <p className="text-gray-400 mt-2">{error.message || "Please try again later"}</p>
        </div>
      </div>
    );
  }

  // Empty state
  if (products.length === 0) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-gray-500 bg-gray-50">
        <div className="text-center">
          <div className="text-6xl mb-4">💰</div>
          <p className="text-xl">No products found in this price range.</p>
          <p className="text-gray-400 mt-2">Check back later for more options!</p>
        </div>
      </div>
    );
  }

  return (
    <section className="py-12 bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-800 mb-4">{title}</h2>
          <p className="text-gray-600 mb-2">
            {products.length} {products.length === 1 ? "product" : "products"} available
          </p>
          <div className="mt-6 flex justify-center">
            <div className="h-1 w-20 bg-blue-600 rounded"></div>
          </div>
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map((item, index) => {
            const firstImage =
              item.colorImages && Object.keys(item.colorImages).length > 0
                ? item.colorImages[Object.keys(item.colorImages)[0]][0]
                : null;
            const price = item.sellingPrice || item.price;

            return (
              <div
                key={item.id || index}
                className="group bg-white shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden cursor-pointer rounded-lg"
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

                  {/* Discount Badge */}
                  {item.discount && (
                    <div className="absolute top-3 right-3 bg-red-500 text-white px-3 py-1 rounded-full text-xs font-bold z-10">
                      {item.discount}% OFF
                    </div>
                  )}
                </div>

                {/* Product Details */}
                <div className="p-4 h-[200px] space-y-2 flex flex-col justify-between">
                  <h3 className="text-base font-semibold text-gray-800 line-clamp-2 group-hover:text-blue-600 transition-colors py-1">
                    {item.title || "Unnamed Product"}
                  </h3>
                  <p className="text-sm text-gray-500 h-[50px] overflow-hidden line-clamp-2">
                    {item.description || "No description available"}
                  </p>

                  <div className="flex items-baseline gap-2 mt-3">
                    <span className="text-blue-700 font-bold text-lg">₹{price}</span>
                    {item.discount && (
                      <span className="text-gray-400 line-through text-sm">₹{item.price}</span>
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

export default PriceRangePage;