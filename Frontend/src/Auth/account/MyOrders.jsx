// MyOrders.jsx - FIXED CANCEL FUNCTIONALITY
import React, { useEffect, useState } from "react";
import { ShoppingBag, Loader } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchUserOrders,
  cancelOrder,
  updateOrderStatus,
  clearOrderError,
  clearOrderSuccess,
} from "../../redux/slices/orderSlice.js";

const MyOrders = ({ navigate: navProp }) => {
  const navigate = navProp || useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  // Redux state
  const { user } = useSelector((state) => state.auth);
  const { orders, loading, error, success } = useSelector((state) => state.order);

  const [filter, setFilter] = useState("ongoing");

  // Get user ID
  const getUserId = () => {
    if (!user) return null;
    return user.phoneNumber || user.phone || user.id || user._id || null;
  };

  // Fetch orders on mount
  useEffect(() => {
    const userId = getUserId();
    
    console.log("🔍 User object in MyOrders:", user);
    console.log("🔍 User ID being used for fetch:", userId);
    
    if (userId) {
      dispatch(fetchUserOrders(userId));
    } else {
      console.warn("⚠️ No valid user ID found, cannot fetch orders");
    }
  }, [dispatch, user]);

  // Load correct tab when coming from checkout success
  useEffect(() => {
    if (location.state?.tab === "orders") {
      setFilter("ongoing");
    }
  }, [location]);

  // Handle success messages
  useEffect(() => {
    if (success) {
      dispatch(clearOrderSuccess());
      // Refresh orders after success
      const userId = getUserId();
      if (userId) {
        dispatch(fetchUserOrders(userId));
      }
    }
  }, [success, dispatch]);

  // Handle errors
  useEffect(() => {
    if (error) {
      alert(`⚠️ ${error}`);
      dispatch(clearOrderError());
    }
  }, [error, dispatch]);

  // Filter orders based on status
  const filteredOrders = orders.filter((order) => {
    if (filter === "history") return true;
    if (filter === "ongoing") return order.status === "Order Placed" || order.status === "Processing" || order.status === "Shipped";
    if (filter === "canceled") return order.status === "Cancelled";
    return order.status === filter;
  });

  // ✅ FIXED: Handle cancel order - use orderId field, not _id
  const handleCancelOrder = (order) => {
    if (window.confirm("Are you sure you want to cancel this order?")) {
      console.log("🔴 Canceling order with orderId:", order.orderId);
      console.log("🔴 Full order object:", order);
      
      // ✅ USE orderId field (like "CKT_08093273_46434")
      dispatch(cancelOrder(order.orderId));
    }
  }

  // ✅ FIXED: Handle mark as delivered - use orderId field
  const handleMarkDelivered = (order) => {
    console.log("✅ Marking delivered with orderId:", order.orderId);
    dispatch(updateOrderStatus({ 
      orderId: order.orderId, // Use orderId field
      status: "Delivered", 
      note: "Marked as delivered by user" 
    }));
  };

  // Loading state
  if (loading && orders.length === 0) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-10">
        <div className="flex flex-col items-center justify-center py-20">
          <Loader className="animate-spin text-indigo-600 mb-4" size={48} />
          <p className="text-gray-600">Loading your orders...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">My Orders</h2>

      {/* Tabs */}
      <div className="flex gap-4 mb-8 border-b border-gray-200">
        {["ongoing", "canceled", "history"].map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`pb-2 border-b-2 capitalize ${
              filter === tab
                ? "border-indigo-600 text-indigo-600 font-medium"
                : "border-transparent text-gray-500 hover:text-indigo-600"
            }`}
          >
            {tab === "history" ? "All Orders" : tab}
          </button>
        ))}
      </div>

      {/* Empty State */}
      {filteredOrders.length === 0 ? (
        <div className="text-center py-10 text-gray-500">
          <ShoppingBag size={48} className="mx-auto mb-4 text-gray-300" />
          <p>No {filter === "history" ? "orders" : filter + " orders"} found</p>
          <button
            onClick={() => navigate("/collection")}
            className="mt-4 bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition"
          >
            Start Shopping
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredOrders.map((order) => (
            <div
              key={order._id}
              className="bg-white shadow-sm rounded-lg p-6 border border-gray-100"
            >
              <div className="flex justify-between items-center mb-3">
                <h3 className="text-lg font-semibold text-gray-800">
                  Order #{order.orderId}
                </h3>

                <span
                  className={`text-sm px-3 py-1 rounded-full ${
                    order.status === "Order Placed" || order.status === "Processing"
                      ? "bg-yellow-100 text-yellow-800"
                      : order.status === "Shipped"
                      ? "bg-blue-100 text-blue-800"
                      : order.status === "Delivered"
                      ? "bg-green-100 text-green-700"
                      : order.status === "Cancelled"
                      ? "bg-red-100 text-red-700"
                      : "bg-gray-100 text-gray-700"
                  }`}
                >
                  {order.status}
                </span>
              </div>

              <p className="text-gray-500 text-sm mb-2">
                Date: {new Date(order.createdAt).toLocaleString()}
              </p>

              {order.paymentMethod && (
                <p className="text-gray-500 text-sm mb-4">
                  Payment: <span className="capitalize">{order.paymentMethod}</span>
                </p>
              )}

              {/* Shipping Address */}
              {order.shippingAddress && (
                <div className="mb-4 p-3 bg-gray-50 rounded-lg text-sm text-gray-700">
                  <p className="font-medium mb-1">Shipping Address:</p>
                  <p>{order.shippingAddress.street}, {order.shippingAddress.village}</p>
                  <p>
                    {order.shippingAddress.district}, {order.shippingAddress.state} - {order.shippingAddress.pincode}
                  </p>
                </div>
              )}

              {/* Items */}
              <div className="divide-y divide-gray-100">
                {order.items.map((item, index) => (
                  <div key={index} className="py-3 flex items-center gap-4">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-16 h-16 rounded object-cover border"
                    />

                    <div className="flex-1">
                      <h4 className="font-medium text-gray-800">
                        {item.title}
                      </h4>
                      <p className="text-sm text-gray-500">
                        {item.selectedSize} / {item.selectedColor}
                      </p>
                      <p className="text-sm text-gray-600">
                        Qty: {item.quantity} × ₹{item.price}
                      </p>
                    </div>

                    <p className="text-gray-900 font-semibold">
                      ₹{(item.price * item.quantity).toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>

              {/* Order Status History */}
              {order.statusHistory && order.statusHistory.length > 1 && (
                <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                  <p className="text-sm font-medium text-gray-700 mb-2">Order Timeline:</p>
                  <div className="space-y-1">
                    {order.statusHistory.map((history, idx) => (
                      <div key={idx} className="text-xs text-gray-600 flex justify-between">
                        <span>{history.status}</span>
                        <span>{new Date(history.timestamp).toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Footer */}
              <div className="flex justify-between items-center mt-4">
                <span className="font-semibold text-gray-800">
                  Total: ₹{order.totalAmount.toFixed(2)}
                </span>

                {(order.status === "Order Placed" || order.status === "Processing") && (
                  <div className="flex gap-3">
                    <button
                      onClick={() => handleMarkDelivered(order)}
                      disabled={loading}
                      className="px-4 py-1 bg-green-100 text-green-700 text-sm rounded-lg hover:bg-green-200 disabled:opacity-50"
                    >
                      Mark as Delivered
                    </button>

                    <button
                      onClick={() => handleCancelOrder(order)}
                      disabled={loading}
                      className="px-4 py-1 bg-red-100 text-red-700 text-sm rounded-lg hover:bg-red-200 disabled:opacity-50"
                    >
                      {loading ? "Cancelling..." : "Cancel Order"}
                    </button>
                  </div>
                )}

                {order.status === "Shipped" && (
                  <button
                    onClick={() => handleMarkDelivered(order)}
                    disabled={loading}
                    className="px-4 py-1 bg-green-100 text-green-700 text-sm rounded-lg hover:bg-green-200 disabled:opacity-50"
                  >
                    Mark as Delivered
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyOrders;