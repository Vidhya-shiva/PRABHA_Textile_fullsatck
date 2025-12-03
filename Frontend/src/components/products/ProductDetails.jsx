import React, { useEffect, useState, useMemo, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import RelatedProducts from "./RelatedProducts";
import WishlistButton from "../minions/WishlistButton";
import AddToCartButton from "../minions/AddToCartButton";
import BuyNowButton from "../minions/BuyNowButton";
import ShareButton from "../minions/ShareButton";
import { fetchProductById, clearCurrentProduct } from "../../redux/slices/productSlice";
import { fetchInstructionById, clearCurrentInstruction } from "../../redux/slices/instructionSlice";

const ProductDetails = () => {
  const [selectedSize, setSelectedSize] = useState(null);
  const [selectedColor, setSelectedColor] = useState(null);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [loadTimeout, setLoadTimeout] = useState(false);
  
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { currentProduct: product, loading, error } = useSelector(
    (state) => state.products
  );

  const { currentInstruction: instruction, loading: instructionLoading, error: instructionError } = useSelector(
    (state) => state.instructions
  );

  // ✅ OPTIMIZED: Add loading timeout
  useEffect(() => {
    if (loading) {
      const timer = setTimeout(() => {
        setLoadTimeout(true);
        console.error("⏰ Loading timeout - Product fetch took too long");
      }, 10000);

      return () => clearTimeout(timer);
    } else {
      setLoadTimeout(false);
    }
  }, [loading]);

  // ✅ OPTIMIZED: Fetch product from API only once
  useEffect(() => {
    console.log("🔍 Fetching product with ID:", id);
    if (id) {
      dispatch(fetchProductById(id));
    }

    return () => {
      dispatch(clearCurrentProduct());
      dispatch(clearCurrentInstruction());
    };
  }, [id, dispatch]);

  // ✅ OPTIMIZED: Fetch instruction only when product loads
  useEffect(() => {
    if (product && product.instructionId) {
      console.log("📄 Fetching instruction with ID:", product.instructionId);
      dispatch(fetchInstructionById(product.instructionId));
    } else {
      dispatch(clearCurrentInstruction());
    }
  }, [product, dispatch]);

  // ✅ OPTIMIZED: Memoize available sizes
  const availableSizes = useMemo(() => {
    return Object.keys(product?.stockDetails || {});
  }, [product]);

  // ✅ OPTIMIZED: Set initial size once
  useEffect(() => {
    if (availableSizes.length > 0 && !selectedSize) {
      setSelectedSize(availableSizes[0]);
    }
  }, [availableSizes, selectedSize]);

  // ✅ OPTIMIZED: Memoize available colors
  const availableColors = useMemo(() => {
    if (!selectedSize || !product?.stockDetails) return [];
    return Object.keys(product.stockDetails[selectedSize] || {});
  }, [selectedSize, product]);

  // ✅ OPTIMIZED: Update color when size changes
  useEffect(() => {
    if (availableColors.length > 0) {
      setSelectedColor(availableColors[0]);
      setSelectedImageIndex(0);
    } else {
      setSelectedColor(null);
    }
  }, [availableColors]);

  // ✅ OPTIMIZED: Memoize selected images
  const selectedImages = useMemo(() => {
    if (!selectedSize || !selectedColor || !product?.stockDetails) return [];
    return product.stockDetails[selectedSize]?.[selectedColor]?.images || [];
  }, [selectedSize, selectedColor, product]);

  // ✅ OPTIMIZED: Memoize stock quantity
  const stockQuantity = useMemo(() => {
    if (!selectedSize || !selectedColor || !product?.stockDetails) return 0;
    return parseInt(
      product.stockDetails[selectedSize]?.[selectedColor]?.quantity
    ) || 0;
  }, [selectedSize, selectedColor, product]);

  // ✅ OPTIMIZED: Memoize stock type label
  const stockTypeLabel = useMemo(() => {
    if (!product) return "Size";
    
    const isKids = product.collection === "Kids & Pattu Pavadi Set";
    const isDhotiOrCombo =
      product.collection === "Dhoti Set" ||
      product.collection === "Couple Combo";
    const isSaree = !isKids && !isDhotiOrCombo;

    if (isKids) return "Age Range";
    if (isDhotiOrCombo) return "Size";
    if (isSaree) return "Meter";
    return "Size";
  }, [product]);

  // ✅ OPTIMIZED: Memoize quantity change handler
  const handleQuantityChange = useCallback((e) => {
    const value = parseInt(e.target.value);
    if (value >= 1 && value <= stockQuantity) {
      setQuantity(value);
    }
  }, [stockQuantity]);

  // ✅ OPTIMIZED: Memoize all colors
  const allColors = useMemo(() => {
    if (!product?.stockDetails) return [];
    
    const colorSet = new Set();
    Object.values(product.stockDetails).forEach((sizeData) => {
      Object.keys(sizeData).forEach((color) => colorSet.add(color));
    });
    return Array.from(colorSet);
  }, [product]);

  // ✅ IMPROVED LOADING STATE
  if (loading && !error && !loadTimeout && !product) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 text-lg">Loading product...</p>
          <p className="mt-2 text-gray-500 text-sm">This may take a few seconds</p>
        </div>
      </div>
    );
  }

  // ✅ IMPROVED ERROR STATE
  if (error || loadTimeout) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="text-center bg-white p-8 rounded-xl shadow-lg max-w-md">
          <div className="text-6xl mb-4">❌</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            {loadTimeout ? "Request Timeout" : "Error Loading Product"}
          </h2>
          <p className="text-gray-600 mb-4">
            {loadTimeout 
              ? "The request took too long to complete. Please check your connection and try again."
              : typeof error === 'string' ? error : error?.message || "Product not found"
            }
          </p>
          <button
            onClick={() => navigate(-1)}
            className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  // ✅ Check if product exists after loading
  if (!product && !loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="text-center bg-white p-8 rounded-xl shadow-lg max-w-md">
          <div className="text-6xl mb-4">❌</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Product Not Available</h2>
          <p className="text-gray-600 mb-4">The requested product could not be loaded.</p>
          <button
            onClick={() => navigate(-1)}
            className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="space-y-3 sm:space-y-12">
        {/* ========== TOP SECTION ========== */}
        <div className="flex flex-col lg:flex-row bg-white overflow-hidden">
          {/* ---------- LEFT: IMAGE SECTION ---------- */}
          <div className="w-full lg:w-1/2 flex items-center justify-center p-3 sm:p-4 relative">
            <div className="absolute top-5 right-6 flex flex-col gap-2 lg:hidden z-20">
              <WishlistButton product={product} iconOnly />
              <ShareButton title={product.title} />
            </div>
            <div className="relative w-full max-w-[500px] aspect-square flex items-center justify-center overflow-hidden rounded-2xl shadow-md bg-gray-50">
              {selectedImages?.length > 0 ? (
                <img
                  src={selectedImages[selectedImageIndex || 0]}
                  alt={`${selectedColor}-main`}
                  loading="lazy"
                  className="w-full h-auto object-contain transition-transform duration-500"
                />
              ) : (
                <div className="text-center p-6 text-gray-500 flex flex-col items-center justify-center">
                  <div className="text-3xl sm:text-4xl mb-2">📷</div>
                  <p className="text-xs sm:text-sm">No Image Available</p>
                </div>
              )}

              {selectedImages?.length > 1 && (
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/50 to-transparent pt-3 pb-2 sm:pt-5 sm:pb-3">
                  <div className="flex gap-1.5 sm:gap-2 px-2 sm:px-4 justify-center">
                    {selectedImages.map((img, idx) => (
                      <button
                        key={idx}
                        onClick={() => setSelectedImageIndex(idx)}
                        className={`flex-shrink-0 w-10 h-10 sm:w-12 sm:h-12 rounded-md border-2 overflow-hidden transition-all duration-300 ${
                          selectedImageIndex === idx
                            ? "border-white scale-105 shadow-md"
                            : "border-gray-300 hover:border-white hover:scale-105"
                        }`}
                      >
                        <img
                          src={img}
                          alt={`${selectedColor}-${idx}`}
                          loading="lazy"
                          className="w-full h-auto object-cover"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* ---------- RIGHT: DETAILS SECTION ---------- */}
          <div className="w-full lg:w-1/2 p-4 sm:p-6 lg:p-8 border-t lg:border-t-0 lg:border-l border-gray-200 bg-white relative">
            <div className="space-y-4 sm:space-y-5">
              {/* Header with Wishlist and Share Buttons */}
              <div className="z-10">
                <div className="absolute top-5 right-5 gap-2 hidden lg:flex">
                  <WishlistButton product={product} iconOnly />
                  <ShareButton title={product.title} />
                </div>

                <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 leading-tight pr-20">
                  {product.title || "Unnamed Product"}
                </h1>
              </div>

              {/* Description */}
              <div className="border-gray-200">
                {product.description && (
                  <p className="text-gray-600 text-sm leading-relaxed h-[60px] overflow-scroll overflow-x-hidden">
                    {product.description}
                  </p>
                )}
              </div>

              {/* Price */}
              <div className="bg-gradient-to-r from-gray-50 to-blue-50 p-3 sm:p-4 rounded-xl border border-gray-200 flex items-baseline gap-2 sm:gap-3">
                <span className="text-xl sm:text-2xl font-bold">
                  ₹{product.sellingPrice || product.price}
                </span>
                {product.discount && product.discount > 0 && (
                  <>
                    <span className="text-sm sm:text-lg text-gray-500 line-through">
                      ₹{product.price}
                    </span>
                    <span className="bg-red-100 text-red-800 text-xs sm:text-sm font-semibold px-2 sm:px-3 py-0.5 sm:py-1 rounded-full">
                      {product.discount}% OFF
                    </span>
                  </>
                )}
              </div>

              {/* Sizes/Ages/Meters */}
              {availableSizes.length > 0 && (
                <div>
                  <h3 className="font-semibold text-gray-900 text-base sm:text-lg mb-2">
                    Select {stockTypeLabel}
                  </h3>
                  <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2">
                    {availableSizes.map((size) => {
                      const totalStockForSize = Object.values(
                        product.stockDetails[size] || {}
                      ).reduce(
                        (sum, colorData) =>
                          sum + (parseInt(colorData.quantity) || 0),
                        0
                      );

                      return (
                        <button
                          key={size}
                          onClick={() => setSelectedSize(size)}
                          disabled={totalStockForSize === 0}
                          className={`py-2 sm:py-2 px-2 border-2 rounded-lg text-xs sm:text-sm font-medium transition-all duration-200 ${
                            selectedSize === size
                              ? "bg-indigo-600 text-white border-indigo-600 shadow-md"
                              : totalStockForSize === 0
                              ? "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed"
                              : "bg-white text-gray-700 border-gray-300 hover:border-indigo-400"
                          }`}
                          title={
                            totalStockForSize === 0
                              ? "Out of stock"
                              : `${totalStockForSize} available`
                          }
                        >
                          {stockTypeLabel === "Meter" ? `${size}m` : size}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Colors */}
              {availableColors.length > 0 && (
                <div className="space-y-2 sm:space-y-3">
                  <h3 className="font-semibold text-gray-900 text-base sm:text-lg">
                    Colors{" "}
                    {selectedSize &&
                      `for ${
                        stockTypeLabel === "Meter"
                          ? `${selectedSize}m`
                          : selectedSize
                      }`}
                  </h3>
                  <div className="flex flex-wrap gap-3 sm:gap-4">
                    {availableColors.map((color) => {
                      const colorData =
                        product.stockDetails[selectedSize]?.[color];
                      const stockLeft = parseInt(colorData?.quantity) || 0;
                      const colorName = colorData?.codename || color;

                      return (
                        <div
                          key={color}
                          className="flex flex-col items-center space-y-1"
                        >
                          <button
                            onClick={() => {
                              setSelectedColor(color);
                              setSelectedImageIndex(0);
                            }}
                            disabled={stockLeft === 0}
                            title={`${colorName} - ${stockLeft} available`}
                            className={`w-7 h-7 sm:w-9 sm:h-9 rounded-full shadow-sm transition-all duration-300 flex items-center justify-center ${
                              selectedColor === color
                                ? "ring-2 ring-indigo-400 ring-offset-2 scale-110"
                                : stockLeft === 0
                                ? "opacity-50 cursor-not-allowed"
                                : "hover:scale-105 border-gray-300"
                            }`}
                            style={{ backgroundColor: color.toLowerCase() }}
                          ></button>
                          <span className="text-[10px] sm:text-xs font-medium text-gray-700 text-center max-w-[60px] truncate">
                            {colorName}
                          </span>
                          <span
                            className={`text-[10px] sm:text-xs font-semibold ${
                              stockLeft > 10
                                ? "text-green-600"
                                : stockLeft > 0
                                ? "text-orange-500"
                                : "text-red-600"
                            }`}
                          >
                            {stockLeft > 0
                              ? `${stockLeft} left`
                              : "Out of stock"}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Quantity & Add to Cart + Buy Now */}
              {stockQuantity > 0 && (
                <div className="space-y-3 sm:space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-gray-900 text-base sm:text-lg">
                      Quantity
                    </h3>
                    <span className="text-sm text-gray-500">
                      {stockQuantity} available
                    </span>
                  </div>
                  
                  {/* Quantity Selector */}
                  <div className="flex items-center border border-gray-300 rounded-xl overflow-hidden bg-white w-full sm:w-1/3">
                    <button
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="w-1/3 h-10 sm:h-12 flex items-center justify-center hover:bg-gray-100 text-gray-600 text-xl font-bold"
                    >
                      −
                    </button>
                    <input
                      type="number"
                      min="1"
                      max={stockQuantity}
                      value={quantity}
                      onChange={handleQuantityChange}
                      className="w-1/3 text-center border-x border-gray-300 py-2 text-base sm:text-lg font-semibold focus:outline-none"
                    />
                    <button
                      onClick={() =>
                        setQuantity((q) => Math.min(stockQuantity, q + 1))
                      }
                      className="w-1/3 h-10 sm:h-12 flex items-center justify-center hover:bg-gray-100 text-gray-600 text-xl font-bold"
                    >
                      +
                    </button>
                  </div>

                  {/* Buttons Container */}
                  <div className="flex flex-col sm:flex-row gap-3 w-full">
                    {/* Add to Cart Button - 50% width on desktop */}
                    <div className="w-full sm:w-1/2">
                      <AddToCartButton
                        product={product}
                        selectedSize={selectedSize}
                        selectedColor={selectedColor}
                        quantity={quantity}
                      />
                    </div>

                    {/* Buy Now Button - 50% width on desktop */}
                    <div className="w-full sm:w-1/2">
                      <BuyNowButton
                        product={product}
                        selectedSize={selectedSize}
                        selectedColor={selectedColor}
                        quantity={quantity}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Out of Stock Message */}
              {stockQuantity === 0 && selectedSize && selectedColor && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-center">
                  <p className="text-red-800 font-semibold">
                    This item is currently out of stock
                  </p>
                  <p className="text-red-600 text-sm mt-1">
                    Please check back later or choose a different color/size
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ========== BOTTOM SECTION ========== */}
        <div className="grid grid-cols-1 lg:grid-cols-2">
          {/* Product Details */}
          <div className="bg-white p-4 sm:p-6 border border-gray-200 overflow-hidden">
            <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-3 sm:mb-4">
              Product Details
            </h3>
            <div className="space-y-3 sm:space-y-4">
              <DetailRow label="Product ID" value={product.id} />
              <DetailRow label="Collection" value={product.collection} />
              <DetailRow label="Stock Type" value={stockTypeLabel} />
              <DetailRow
                label="Available Sizes"
                value={availableSizes.join(", ")}
              />
              <DetailRow
                label="Available Colors"
                value={allColors.join(", ")}
              />
              <DetailRow label="Stock Status" value={product.stock} />
              {product.sareeType && (
                <DetailRow label="Saree Type" value={product.sareeType} />
              )}
              {product.sleeveType && (
                <DetailRow label="Sleeve Type" value={product.sleeveType} />
              )}
              {product.age && (
                <DetailRow label="Age Range" value={product.age} />
              )}
            </div>
          </div>

          {/* CARE INSTRUCTIONS */}
          {product.instructionId && (
            <div className="bg-white p-4 sm:p-6 border border-gray-200 overflow-hidden">
              {/* Loading State */}
              {instructionLoading && (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto"></div>
                  <p className="mt-2 text-gray-600 text-sm">Loading instructions...</p>
                </div>
              )}

              {/* Error State */}
              {instructionError && !instructionLoading && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <p className="text-red-800 text-sm font-semibold">
                    ⚠️ Failed to load care instructions
                  </p>
                  <p className="text-red-600 text-xs mt-1">
                    {instructionError?.message || "Please try again later"}
                  </p>
                </div>
              )}

              {/* Instruction Content */}
              {!instructionLoading && !instructionError && instruction && (
                <>
                  <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 mb-4">
                    <span className="text-xs sm:text-sm font-medium text-gray-700">
                      INSTRUCTION ID:
                    </span>
                    <span className="font-semibold text-gray-900 bg-gray-50 px-1.5 sm:px-2 py-0.5 text-xs sm:text-sm">
                      {instruction.id}
                    </span>
                  </div>

                  <h4 className="text-base sm:text-lg font-bold text-gray-800 mb-3 sm:mb-4">
                    {instruction.heading}
                  </h4>

                  {instruction.subheadings && instruction.subheadings.length > 0 ? (
                    <div className="space-y-2 sm:space-y-3">
                      {instruction.subheadings.map((sub, idx) => (
                        <div key={idx} className="flex text-xs sm:text-sm">
                          <div className="font-semibold text-gray-700 min-w-[120px]">
                            {sub.subheading.toUpperCase()}:
                          </div>
                          <div className="text-gray-700 ml-2 flex-1">
                            {sub.description || "—"}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 text-center py-4 italic text-xs sm:text-sm">
                      No sub-instructions available.
                    </p>
                  )}
                </>
              )}

              {/* No Instruction Found */}
              {!instructionLoading && !instructionError && !instruction && (
                <div className="text-center py-8">
                  <div className="text-4xl mb-2">📄</div>
                  <p className="text-gray-500 text-sm">No instruction details available</p>
                </div>
              )}
            </div>
          )}

          {/* If no instructionId exists */}
          {!product.instructionId && (
            <div className="bg-white p-4 sm:p-6 border border-gray-200 overflow-hidden">
              <div className="text-center py-8">
                <div className="text-4xl mb-2">ℹ️</div>
                <p className="text-gray-500 text-sm">No care instructions assigned to this product</p>
              </div>
            </div>
          )}
        </div>

        {/* Related Products */}
        <RelatedProducts currentProduct={product} />
      </div>
    </div>
  );
};

export default ProductDetails;

// ✅ OPTIMIZED: Memoized DetailRow component
const DetailRow = React.memo(({ label, value }) => (
  <div className="flex flex-col sm:flex-row sm:items-center justify-between py-1.5 sm:py-2 border-b border-gray-100 last:border-b-0 text-xs sm:text-sm">
    <span className="text-gray-600 font-medium">{label}</span>
    <span className="text-gray-900 font-semibold text-right">
      {value || "—"}
    </span>
  </div>
));