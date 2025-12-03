import React, { useEffect, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { 
  fetchCart, 
  updateCartItem, 
  removeFromCart, 
  clearCart 
} from "../redux/slices/cartSlice";

const CartPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { cart, loading, error } = useSelector((state) => state.cart);
  const { user } = useSelector((state) => state.auth);
  
  // 🔧 Ref to track if initial fetch is done
  const initialFetchDone = useRef(false);
  
  // ✅ Get userId - NO GUEST fallback
  const getUserId = () => {
    if (!user) return null;
    return user.phoneNumber || user.phone || user.id || user._id || null;
  };
  
  const userId = getUserId();
  const isLoggedIn = !!userId;

  // Redirect if not logged in and fetch cart ONCE
  useEffect(() => {
    if (!isLoggedIn) {
      console.warn("⚠️ User not logged in, redirecting to login");
      alert("Please login to view your cart");
      navigate("/login");
      return;
    }

    // 🔧 FIXED: Only fetch once on mount
    if (!initialFetchDone.current) {
      console.log("🛒 CartPage mounted - Fetching cart for userId:", userId);
      initialFetchDone.current = true;
      
      dispatch(fetchCart(userId));
    }
  }, [dispatch, userId, isLoggedIn, navigate]);

  // ✅ Define cartItems and totalPrice
  const cartItems = cart?.items || [];
  const totalPrice = cart?.totalPrice || 0;

  // 🔧 REMOVED: The useEffect that was auto-triggering cartUpdated event
  // This was causing infinite loop!

  const handleUpdateQuantity = (index, newQuantity) => {
    if (newQuantity < 1) return;
    
    console.log("🔄 Updating quantity for item", index, "to", newQuantity);
    
    dispatch(updateCartItem({ userId, itemIndex: index, quantity: newQuantity }))
      .unwrap()
      .then(() => {
        console.log("✅ Quantity updated, triggering cart update event");
        // 🔧 FIXED: Only trigger event after user action
        setTimeout(() => {
          window.dispatchEvent(new Event("cartUpdated"));
        }, 200);
      })
      .catch((err) => {
        console.error("❌ Error updating quantity:", err);
      });
  };

  const handleRemoveFromCart = (index) => {
    console.log("🗑️ Removing item at index:", index);
    
    dispatch(removeFromCart({ userId, itemIndex: index }))
      .unwrap()
      .then(() => {
        console.log("✅ Item removed, triggering cart update event");
        // 🔧 FIXED: Only trigger event after user action
        setTimeout(() => {
          window.dispatchEvent(new Event("cartUpdated"));
        }, 200);
      })
      .catch((err) => {
        console.error("❌ Error removing item:", err);
      });
  };

  const handleClearCart = () => {
    if (window.confirm("Are you sure you want to clear your cart?")) {
      console.log("🧹 Clearing entire cart");
      
      dispatch(clearCart(userId))
        .unwrap()
        .then(() => {
          console.log("✅ Cart cleared, triggering cart update event");
          // 🔧 FIXED: Only trigger event after user action
          setTimeout(() => {
            window.dispatchEvent(new Event("cartUpdated"));
          }, 200);
        })
        .catch((err) => {
          console.error("❌ Error clearing cart:", err);
        });
    }
  };

  const handleProceedToCheckout = (e) => {
    e.preventDefault();
    
    // Double check login
    if (!isLoggedIn || !userId) {
      alert("Please login to proceed to checkout");
      navigate("/login");
      return;
    }
    
    if (cartItems.length === 0) {
      alert("Your cart is empty");
      return;
    }
    
    console.log("✅ Proceeding to checkout");
    navigate("/checkout");
  };

  if (loading && !cart) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 text-lg">Loading cart...</p>
        </div>
      </div>
    );
  }

  if (error && !cart) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="text-center bg-white p-8 rounded-xl shadow-lg max-w-md">
          <div className="text-6xl mb-4">❌</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Error Loading Cart</h2>
          <p className="text-gray-600 mb-4">{error?.message || "Failed to load cart"}</p>
          <button
            onClick={() => dispatch(fetchCart(userId))}
            className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 mt-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-8">
          Shopping Cart
        </h1>

        {cartItems.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-8 text-center">
            <div className="text-gray-500 text-lg mb-4">Your cart is empty</div>
            <Link
              to="/collection"
              className="inline-block bg-indigo-600 text-white font-medium py-2 px-6 rounded-lg hover:bg-indigo-700 transition-colors"
            >
              Continue Shopping
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <div className="bg-white rounded-lg shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200">
                  <div className="flex justify-between items-center">
                    <h2 className="text-lg font-semibold text-gray-900">
                      {cartItems.length} {cartItems.length === 1 ? "Item" : "Items"}
                    </h2>
                    <button
                      onClick={handleClearCart}
                      disabled={loading}
                      className="text-sm text-red-600 hover:text-red-800 font-medium disabled:opacity-50"
                    >
                      Clear Cart
                    </button>
                  </div>
                </div>

                <div className="divide-y divide-gray-200">
                  {cartItems.map((item, index) => (
                    <div key={index} className="p-6">
                      <div className="flex flex-col sm:flex-row gap-4">
                        <div className="w-full sm:w-24 h-32 sm:h-24 flex-shrink-0">
                          <img
                            src={item.image}
                            alt={item.title}
                            className="w-full h-full object-cover rounded-md"
                          />
                        </div>

                        <div className="flex-1">
                          <div className="flex justify-between">
                            <div>
                              <h3 className="text-lg font-medium text-gray-900">
                                {item.title}
                              </h3>
                              <p className="text-sm text-gray-500 mt-1">
                                {item.selectedSize} / {item.selectedColor}
                              </p>
                              <p className="text-sm text-gray-500 mt-1">
                                {item.collection}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="text-lg font-semibold text-gray-900">
                                ₹{item.price}
                              </p>
                              {item.discount && item.discount > 0 && (
                                <p className="text-sm text-gray-500 line-through">
                                  ₹{item.originalPrice}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex justify-between items-center mt-4">
                            <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden">
                              <button
                                onClick={() => handleUpdateQuantity(index, item.quantity - 1)}
                                disabled={loading}
                                className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 text-gray-600 disabled:opacity-50"
                              >
                                −
                              </button>
                              <span className="w-12 text-center font-medium">
                                {item.quantity}
                              </span>
                              <button
                                onClick={() => handleUpdateQuantity(index, item.quantity + 1)}
                                disabled={loading}
                                className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 text-gray-600 disabled:opacity-50"
                              >
                                +
                              </button>
                            </div>

                            <button
                              onClick={() => handleRemoveFromCart(index)}
                              disabled={loading}
                              className="text-sm text-red-600 hover:text-red-800 font-medium disabled:opacity-50"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">
                  Order Summary
                </h2>

                <div className="space-y-3 mb-6">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Subtotal</span>
                    <span className="font-medium">₹{totalPrice.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Shipping</span>
                    <span className="font-medium">Free</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Tax</span>
                    <span className="font-medium">₹0.00</span>
                  </div>
                  <div className="border-t border-gray-200 pt-3">
                    <div className="flex justify-between">
                      <span className="text-lg font-semibold text-gray-900">Total</span>
                      <span className="text-lg font-semibold text-gray-900">
                        ₹{totalPrice.toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={handleProceedToCheckout}
                  disabled={cartItems.length === 0}
                  className="w-full bg-indigo-600 text-white font-medium py-3 px-4 rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Proceed to Checkout
                </button>

                <Link
                  to="/collection"
                  className="block w-full text-center mt-3 text-indigo-600 hover:text-indigo-800 font-medium"
                >
                  Continue Shopping
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CartPage;