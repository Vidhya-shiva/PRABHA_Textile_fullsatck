import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { gsap } from "gsap";
import { addToCart } from "../../redux/slices/cartSlice";

const AddToCartButton = ({
  product,
  selectedSize,
  selectedColor,
  quantity,
}) => {
  const buttonRef = useRef(null);
  const [isAdding, setIsAdding] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { user } = useSelector((state) => state.auth);
  const { loading } = useSelector((state) => state.cart);

  // ✅ FIXED: NO GUEST FALLBACK
  const getUserId = () => {
    if (!user) return null;
    return user.phoneNumber || user.phone || user.id || user._id || null;
  };

  const userId = getUserId();

  useEffect(() => {
    const button = buttonRef.current;
    if (!button) return;

    const handleClick = async (e) => {
      e.preventDefault();
      if (isAdding || loading) return;

      // ✅ Check if user is logged in
      if (!userId) {
        alert("Please login to add items to cart");
        navigate("/login");
        return;
      }

      // ✅ Basic validation
      if (!product) {
        alert("No product selected!");
        return;
      }
      if (!selectedSize || !selectedColor) {
        alert("Please select size and color.");
        return;
      }

      // ✅ Stock validation
      const stockQuantity =
        parseInt(product.stockDetails?.[selectedSize]?.[selectedColor]?.quantity) ||
        0;
      if (stockQuantity === 0) {
        alert("This item is out of stock!");
        return;
      }
      if (quantity > stockQuantity) {
        alert(`Only ${stockQuantity} item(s) available in stock.`);
        return;
      }

      setIsAdding(true);
      console.log("➕ Adding to cart:", {
        userId,
        productId: product.id,
        selectedSize,
        selectedColor,
        quantity
      });

      try {
        // ✅ Dispatch addToCart action and WAIT for it
        const resultAction = await dispatch(
          addToCart({
            userId,
            productId: product.id,
            selectedSize,
            selectedColor,
            quantity,
          })
        ).unwrap(); // ✅ IMPORTANT: unwrap() to get the actual result

        console.log("✅ Item added to cart successfully:", resultAction);

        // ✅ Animate with GSAP
        gsap.fromTo(
          button,
          { scale: 1 },
          {
            scale: 0.9,
            duration: 0.1,
            yoyo: true,
            repeat: 1,
            ease: "power1.inOut",
            onComplete: () => {
              setIsAdding(false);

              // ✅ Success toast
              const msg = document.createElement("div");
              msg.textContent = "✅ Added to cart!";
              msg.className =
                "fixed bottom-5 right-5 bg-green-600 text-white px-4 py-2 rounded-md shadow-md z-50";
              document.body.appendChild(msg);

              setTimeout(() => {
                msg.style.opacity = "0";
                msg.style.transition = "opacity 0.5s";
                setTimeout(() => msg.remove(), 500);
              }, 2000);

              // ✅ FIXED: Navigate after longer delay to ensure backend saves
              setTimeout(() => {
                console.log("🚀 Navigating to cart page");
                navigate("/cart");
              }, 1500); // Increased delay
            },
          }
        );

      } catch (error) {
        console.error("❌ Error adding to cart:", error);
        const errorMessage = error?.message || "Failed to add to cart";
        alert(errorMessage);
        setIsAdding(false);
      }
    };

    button.addEventListener("click", handleClick);
    return () => button.removeEventListener("click", handleClick);
  }, [
    product,
    selectedSize,
    selectedColor,
    quantity,
    isAdding,
    loading,
    navigate,
    dispatch,
    userId,
  ]);

  return (
    <div className="flex justify-center items-center w-full">
      <button
        ref={buttonRef}
        disabled={isAdding || loading || !userId}
        className={`relative h-12 rounded-md font-semibold text-sm transition-all duration-300 bg-gray-900 text-white hover:bg-black w-full disabled:opacity-50 disabled:cursor-not-allowed`}
      >
        {!userId
          ? "Login to Add"
          : isAdding || loading
            ? "Adding..."
            : "Add to Cart"
        }
      </button>
    </div>
  );
};

export default AddToCartButton;