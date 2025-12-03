// CheckoutPage.jsx - FIXED VERSION WITH CART COUNT UPDATE
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import {
  clearOrderError,
  clearOrderSuccess
} from "../redux/slices/orderSlice";
import { fetchCart, clearCartState } from "../redux/slices/cartSlice";
import { fetchAddress } from "../redux/slices/addressSlice";

const API_URL = `${import.meta.env.VITE_BACKEND_URL}`;

const CheckoutPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // Redux state
  const { user } = useSelector((state) => state.auth);
  const { cart } = useSelector((state) => state.cart);
  const { address } = useSelector((state) => state.address);
  const { loading, error, success } = useSelector((state) => state.order);

  console.log('cart :', cart);

  // Local state
  const [paymentMethod, setPaymentMethod] = useState("online");
  const [isLoading, setIsLoading] = useState(true);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [placedOrderId, setPlacedOrderId] = useState(null);
  const [processingPayment, setProcessingPayment] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false); // 🆕 Success modal state

  const cartItems = cart?.items || [];
  console.log('cartItems :', cartItems);
  const totalPrice = cart?.totalPrice || 0;

  // ✅ FIXED: Consistent userId logic - SAME AS CartPage
  const getUserId = () => {
    if (!user) return null;
    return user.phoneNumber || user.phone || user.id || user._id || null;
  };

  const userId = getUserId();

  const isUserLoggedIn = () => {
    return !!userId;
  };

  useEffect(() => {
    console.log("🔍 User state in CheckoutPage:", user);
    console.log("🔍 Is logged in:", isUserLoggedIn());
    console.log("🔍 Using userId:", userId);
  }, [user]);

  useEffect(() => {
    if (!isUserLoggedIn()) {
      console.warn("⚠️ User not logged in, redirecting to login");
      navigate("/login");
      return;
    }

    const loadData = async () => {
      await dispatch(fetchCart(userId));
      await dispatch(fetchAddress());
      setIsLoading(false);
    };

    loadData();
  }, [dispatch, user, navigate]);

  useEffect(() => {
    if (error) {
      alert(`⚠️ ${error}`);
      dispatch(clearOrderError());
    }
  }, [error, dispatch]);

  const handlePaymentMethodChange = (method) => setPaymentMethod(method);

  // ✅ Load Razorpay Script
  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  // ✅ FIXED: Function to clear cart completely
  const clearCartCompletely = async () => {
    console.log("🧹 Clearing cart completely for user:", userId);

    try {
      // 1. Clear cart on backend
      await axios.delete(`${API_URL}/cart/${userId}/clear`);
      console.log("✅ Backend cart cleared");

      // 2. Clear Redux state
      dispatch(clearCartState());
      console.log("✅ Redux cart state cleared");

      // 3. Update navbar cart count multiple times to ensure it updates
      window.dispatchEvent(new Event("cartUpdated"));

      setTimeout(() => {
        window.dispatchEvent(new Event("cartUpdated"));
      }, 100);

      setTimeout(() => {
        window.dispatchEvent(new Event("cartUpdated"));
      }, 300);

    } catch (error) {
      console.error("❌ Error clearing cart:", error);
    }
  };

  // ✅ Handle Razorpay Payment
  const handleRazorpayPayment = async (orderData) => {
    try {
      setProcessingPayment(true);

      // Load Razorpay script
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        alert("Failed to load Razorpay SDK. Please check your internet connection.");
        setProcessingPayment(false);
        return;
      }

      // Create Razorpay order
      const { data: razorpayOrderData } = await axios.post(
        `${API_URL}/orders/create-razorpay-order`,
        {
          amount: totalPrice,
          currency: "INR",
          receipt: `receipt_${Date.now()}`,
        }
      );

      console.log("✅ Razorpay order created:", razorpayOrderData);

      const options = {
        key: razorpayOrderData.key_id,
        amount: razorpayOrderData.order.amount,
        currency: razorpayOrderData.order.currency,
        name: "Prabha Tex",
        description: "Order Payment",
        order_id: razorpayOrderData.order.id,
        handler: async function (response) {
          console.log("✅ Payment successful:", response);

          try {
            // Verify payment
            const verifyResponse = await axios.post(
              `${API_URL}/orders/verify-payment`,
              {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }
            );

            console.log("✅ Payment verified:", verifyResponse.data);

            if (verifyResponse.data.success) {
              // Place order after successful payment
              const finalOrderData = {
                ...orderData,
                paymentDetails: {
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                },
              };

              const orderResponse = await axios.post(
                `${API_URL}/orders/place-with-payment`,
                finalOrderData
              );

              console.log("✅ Order placed:", orderResponse.data);

              // ✅ FIXED: Clear cart completely
              await clearCartCompletely();

              setPlacedOrderId(orderResponse.data.orderId);
              setOrderPlaced(true);
              setProcessingPayment(false);
            } else {
              alert("Payment verification failed. Please contact support.");
              setProcessingPayment(false);
            }
          } catch (error) {
            console.error("❌ Error verifying payment:", error);
            alert("Payment verification failed. Please contact support.");
            setProcessingPayment(false);
          }
        },
        prefill: {
          name: user.name || "Customer",
          email: user.email || "",
          contact: user.phone || user.phoneNumber || "",
        },
        theme: {
          color: "#4F46E5",
        },
        modal: {
          ondismiss: function () {
            console.log("Payment cancelled by user");
            setProcessingPayment(false);
          }
        }
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();

    } catch (error) {
      console.error("❌ Error initiating payment:", error);
      alert("Failed to initiate payment. Please try again.");
      setProcessingPayment(false);
    }
  };

  // ✅ Handle COD Order
  const handleCODOrder = async (orderData) => {
    try {
      setProcessingPayment(true);

      // Log the exact data being sent
      console.log("📦 Sending COD order data:", JSON.stringify(orderData, null, 2));

      // Validate order data before sending
      if (!orderData.userId) {
        throw new Error("User ID is missing");
      }
      if (!orderData.items || orderData.items.length === 0) {
        throw new Error("Order items are missing");
      }
      if (!orderData.shippingAddress) {
        throw new Error("Shipping address is missing");
      }

      const orderResponse = await axios.post(
        `${API_URL}/orders/place`,
        orderData,
        {
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      console.log("✅ COD Order response:", orderResponse.data);

      // Clear cart completely
      await clearCartCompletely();

      setPlacedOrderId(orderResponse.data.orderId);
      setShowSuccessModal(true);
      setProcessingPayment(false);

      // After 3 seconds, redirect to orders page
      setTimeout(() => {
        setShowSuccessModal(false);
        setOrderPlaced(true);
      }, 3000);

    } catch (error) {
      console.error("❌ Error placing COD order:", error);

      // Detailed error logging
      if (error.response) {
        // Server responded with error
        console.error("Server Error Response:", {
          status: error.response.status,
          data: error.response.data,
          headers: error.response.headers
        });

        alert(`Order failed: ${error.response.data.message || error.response.data.error || 'Server error occurred'}`);
      } else if (error.request) {
        // Request made but no response
        console.error("No response received:", error.request);
        alert("No response from server. Please check your internet connection.");
      } else {
        // Error in request setup
        console.error("Request setup error:", error.message);
        alert(`Error: ${error.message}`);
      }

      setProcessingPayment(false);
    }
  };

  const handlePlaceOrder = async (e) => {
    e && e.preventDefault();

    if (!isUserLoggedIn()) {
      alert("Please log in to place an order.");
      navigate("/login");
      return;
    }

    if (!address) {
      alert("Please add a shipping address before placing your order.");
      navigate("/account", { state: { tab: "addresses" } });
      return;
    }

    // ✅ NEW: PINCODE VALIDATION - MANDATORY
    if (!address.pincode || address.pincode.trim() === "") {
      alert("⚠️ Pincode is required for delivery. Please update your address with a valid pincode.");
      navigate("/account", { state: { tab: "addresses" } });
      return;
    }

    // Validate pincode format (6 digits)
    const pincodeRegex = /^\d{6}$/;
    if (!pincodeRegex.test(address.pincode.trim())) {
      alert("⚠️ Please enter a valid 6-digit pincode.");
      navigate("/account", { state: { tab: "addresses" } });
      return;
    }

    if (!cartItems || cartItems.length === 0) {
      alert("Your cart is empty.");
      navigate("/cart");
      return;
    }

    const orderItems = cartItems.map(item => ({
      id: item.productId,
      productId: item.productId,
      title: item.title,
      price: item.price,
      originalPrice: item.originalPrice,
      discount: item.discount,
      quantity: item.quantity,
      selectedSize: item.selectedSize,
      selectedColor: item.selectedColor,
      image: item.image,
      collection: item.collection,
    }));

    const orderData = {
      userId: userId,
      userEmail: user.email || user?.phone || "N/A",
      userName: user.name || "Customer",
      items: orderItems,
      totalAmount: totalPrice,
      paymentMethod,
      shippingAddress: address,
    };

    console.log("📦 Order data prepared:", orderData);

    // Route to appropriate payment handler
    if (paymentMethod === "online") {
      await handleRazorpayPayment(orderData);
    } else {
      await handleCODOrder(orderData);
    }
  };

  const continueShopping = () => {
    navigate("/prabhaHotCollection");
  };

  const viewMyOrders = () => {
    navigate("/account", { state: { tab: "orders" } });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading checkout...</p>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-8 h-8 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Your Cart is Empty</h1>
            <p className="text-gray-600 mb-6">Add some items to your cart before checking out.</p>
            <button
              onClick={() => navigate("/cart")}
              className="bg-indigo-600 text-white font-medium py-2 px-6 rounded-lg hover:bg-indigo-700 transition-colors"
            >
              Go to Cart
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!address) {
    return (
      <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-8 h-8 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Address Required</h1>
            <p className="text-gray-600 mb-6">Please add a shipping address before placing your order.</p>
            <button
              onClick={() => navigate("/account", { state: { tab: "addresses" } })}
              className="bg-indigo-600 text-white font-medium py-2 px-6 rounded-lg hover:bg-indigo-700 transition-colors"
            >
              Add Shipping Address
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (orderPlaced) {
    return (
      <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
              </svg>
            </div>

            <h1 className="text-2xl font-bold text-gray-900 mb-2">Order Placed Successfully!</h1>
            <p className="text-gray-600 mb-4">Thank you for your purchase. Your order has been confirmed.</p>

            {placedOrderId && (
              <p className="text-sm text-gray-500 mb-6">
                Order ID: <span className="font-medium">{placedOrderId}</span>
              </p>
            )}

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={viewMyOrders}
                className="bg-indigo-600 text-white font-medium py-2 px-6 rounded-lg hover:bg-indigo-700 transition-colors"
              >
                View My Orders
              </button>

              <button
                onClick={continueShopping}
                className="bg-white border border-indigo-600 text-indigo-600 font-medium py-2 px-6 rounded-lg hover:bg-indigo-50 transition-colors"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      {/* 🆕 SUCCESS MODAL */}
      {showSuccessModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full transform animate-bounce-in">
            <div className="text-center">
              {/* Success Icon with Animation */}
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4 animate-scale-in">
                <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                </svg>
              </div>

              {/* Success Message */}
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                🎉 Order Placed Successfully!
              </h2>
              <p className="text-gray-600 mb-4">
                Thank you for your purchase
              </p>

              {placedOrderId && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-3 mb-4">
                  <p className="text-sm text-gray-600">Order ID</p>
                  <p className="text-lg font-semibold text-green-700">{placedOrderId}</p>
                </div>
              )}

              {/* Loading Animation */}
              <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-indigo-600"></div>
                <span>Redirecting to orders page...</span>
              </div>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes bounce-in {
          0% {
            transform: scale(0.3);
            opacity: 0;
          }
          50% {
            transform: scale(1.05);
          }
          70% {
            transform: scale(0.9);
          }
          100% {
            transform: scale(1);
            opacity: 1;
          }
        }
        
        @keyframes scale-in {
          0% {
            transform: scale(0);
          }
          50% {
            transform: scale(1.2);
          }
          100% {
            transform: scale(1);
          }
        }
        
        .animate-bounce-in {
          animation: bounce-in 0.5s ease-out;
        }
        
        .animate-scale-in {
          animation: scale-in 0.6s ease-out;
        }
      `}</style>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-8">Checkout</h1>

        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Shipping Address</h2>
          <div className="text-gray-700 leading-relaxed">
            <p>{address.street}</p>
            <p>
              {address.village}
              {address.po && `, ${address.po}`}
              {address.taluk && `, ${address.taluk}`}
            </p>
            <p>
              {address.district}, {address.state}
            </p>
            <p>{address.country}</p>
            {address.pincode && <p>Pincode: {address.pincode}</p>}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Payment Method</h2>

              <form onSubmit={handlePlaceOrder}>
                <div className="space-y-4 mb-6">
                  {/* Online Payment Option */}
                  <div
                    className={`border rounded-lg p-4 cursor-pointer ${paymentMethod === "online" ? "border-indigo-500 bg-indigo-50" : "border-gray-300"
                      }`}
                    onClick={() => handlePaymentMethodChange("online")}
                  >
                    <div className="flex items-center">
                      <div
                        className={`w-5 h-5 rounded-full border mr-3 flex items-center justify-center ${paymentMethod === "online" ? "border-indigo-500" : "border-gray-400"
                          }`}
                      >
                        {paymentMethod === "online" && <div className="w-3 h-3 bg-indigo-500 rounded-full"></div>}
                      </div>
                      <div>
                        <h3 className="font-medium text-gray-900">Online Payment (Razorpay)</h3>
                        <p className="text-sm text-gray-500">Pay securely using credit/debit card, UPI, or net banking</p>
                      </div>
                    </div>
                  </div>

                  {/* COD Option */}
                  <div
                    className={`border rounded-lg p-4 cursor-pointer ${paymentMethod === "cod" ? "border-indigo-500 bg-indigo-50" : "border-gray-300"
                      }`}
                    onClick={() => handlePaymentMethodChange("cod")}
                  >
                    <div className="flex items-center">
                      <div
                        className={`w-5 h-5 rounded-full border mr-3 flex items-center justify-center ${paymentMethod === "cod" ? "border-indigo-500" : "border-gray-400"
                          }`}
                      >
                        {paymentMethod === "cod" && <div className="w-3 h-3 bg-indigo-500 rounded-full"></div>}
                      </div>
                      <div>
                        <h3 className="font-medium text-gray-900">Cash on Delivery</h3>
                        <p className="text-sm text-gray-500">Pay when you receive your order</p>
                      </div>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={processingPayment}
                  className={`w-full py-3 px-4 rounded-lg font-medium text-white ${processingPayment ? "bg-indigo-400" : "bg-indigo-600 hover:bg-indigo-700"
                    } transition-colors`}
                >
                  {processingPayment ? (
                    <span className="flex items-center justify-center">
                      <svg
                        className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                      </svg>
                      Processing...
                    </span>
                  ) : (
                    `Place Order • ₹${totalPrice.toFixed(2)}`
                  )}
                </button>
              </form>
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm p-6 sticky top-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Order Summary</h2>

              <div className="space-y-4 mb-6">
                {cartItems.map((item, index) => (
                  <div key={index} className="flex items-start">
                    <div className="w-16 h-16 flex-shrink-0">
                      <img src={item.image} alt={item.title} className="w-full h-full object-cover rounded-md" />
                    </div>
                    <div className="ml-4 flex-1">
                      <h3 className="text-sm font-medium text-gray-900">{item.title}</h3>
                      <p className="text-xs text-gray-500 mt-1">
                        {item.selectedSize} / {item.selectedColor}
                      </p>
                      <div className="flex justify-between mt-1">
                        <span className="text-sm text-gray-600">Qty: {item.quantity}</span>
                        <span className="text-sm font-medium">₹{(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t pt-4">
                <div className="flex justify-between mb-2">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-medium">₹{totalPrice.toFixed(2)}</span>
                </div>
                <div className="flex justify-between mb-2">
                  <span className="text-gray-600">Shipping</span>
                  <span className="font-medium">Free</span>
                </div>
                <div className="flex justify-between font-bold text-lg">
                  <span>Total</span>
                  <span>₹{totalPrice.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;