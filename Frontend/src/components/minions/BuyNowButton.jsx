import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { addToCart } from "../../redux/slices/cartSlice";

const BuyNowButton = ({ product, selectedSize, selectedColor, quantity = 1 }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const [loading, setLoading] = useState(false);

  const getUserId = () => {
    if (!user) return null;
    return user.phoneNumber || user.phone || user.id || user._id || null;
  };

  const userId = getUserId();

  const handleBuyNow = async () => {
    if (!userId) {
      alert("Please login to continue");
      navigate("/login");
      return;
    }

    if (!selectedSize) {
      alert("Please select a size");
      return;
    }

    if (!selectedColor) {
      alert("Please select a color");
      return;
    }

    const stockQuantity =
      parseInt(product.stockDetails?.[selectedSize]?.[selectedColor]?.quantity) || 0;

    if (stockQuantity === 0) {
      alert("This item is out of stock");
      return;
    }

    if (quantity > stockQuantity) {
      alert(`Only ${stockQuantity} items available in stock`);
      return;
    }

    setLoading(true);

    try {
      console.log("🛒 Adding to cart before Buy Now:", {
        userId,
        productId: product.id,
        selectedSize,
        selectedColor,
        quantity
      });

      // ✅ FIXED: Don't pass product object
      await dispatch(
        addToCart({
          userId,
          productId: product.id,
          selectedSize,
          selectedColor,
          quantity,
          // ❌ REMOVED: product: product
        })
      ).unwrap();

      console.log("✅ Item added to cart successfully");

      window.dispatchEvent(new Event("cartUpdated"));

      console.log("🚀 Redirecting to checkout...");
      navigate("/checkout");

    } catch (error) {
      console.error("❌ Error in Buy Now:", error);
      const errorMessage = error?.message || "Failed to add item to cart";
      alert(`Error: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleBuyNow}
      disabled={loading}
      className={`w-full py-3 px-6 rounded-lg font-semibold text-white transition-all duration-300 flex items-center justify-center gap-2 ${
        loading
          ? "bg-orange-400 cursor-not-allowed"
          : "bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 shadow-md hover:shadow-lg"
      }`}
    >
      {loading ? (
        <>
          <svg
            className="animate-spin h-5 w-5 text-white"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            ></circle>
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            ></path>
          </svg>
          Processing...
        </>
      ) : (
        <>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13 7l5 5m0 0l-5 5m5-5H6"
            />
          </svg>
          Buy Now
        </>
      )}
    </button>
  );
};

export default BuyNowButton;