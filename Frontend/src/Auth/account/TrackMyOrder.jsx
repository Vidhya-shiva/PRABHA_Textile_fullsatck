// TrackMyOrder.jsx - FIXED CANCEL FUNCTIONALITY
import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Search, Package, Truck, CheckCircle, Clock, MapPin, Loader } from "lucide-react";
import { fetchUserOrders, cancelOrder, clearOrderSuccess } from "../../redux/slices/orderSlice.js";

const TrackMyOrder = ({ orders: propsOrders }) => {
  const dispatch = useDispatch();
  
  const { user } = useSelector((state) => state.auth);
  const { orders: reduxOrders, loading, error, success } = useSelector((state) => state.order);
  
  const [searchOrderId, setSearchOrderId] = useState("");
  const [cancellingOrderId, setCancellingOrderId] = useState(null);

  const getUserId = () => {
    if (!user) return null;
    return user.phoneNumber || user.phone || user.id || user._id || null;
  };

  // Fetch orders when component mounts
  useEffect(() => {
    const userId = getUserId();
    
    console.log("🔍 User object in TrackMyOrder:", user);
    console.log("🔍 User ID being used for fetch:", userId);
    
    if (!propsOrders && userId) {
      console.log("🔥 Dispatching fetchUserOrders with ID:", userId);
      dispatch(fetchUserOrders(userId));
    } else {
      if (!userId) {
        console.warn("⚠️ No valid user ID found, cannot fetch orders");
      }
    }
  }, [dispatch, user, propsOrders]);

  // Clear success message
  useEffect(() => {
    if (success) {
      setTimeout(() => {
        dispatch(clearOrderSuccess());
      }, 3000);
    }
  }, [success, dispatch]);

  // AUTO-REFRESH: Poll for updates every 10 seconds
  useEffect(() => {
    if (!user || propsOrders) return;

    const userId = getUserId();
    if (!userId) return;

    const intervalId = setInterval(() => {
      console.log("🔄 Auto-refreshing user orders...");
      dispatch(fetchUserOrders(userId));
    }, 10000);

    return () => clearInterval(intervalId);
  }, [user, dispatch, propsOrders]);

  const getStatusSteps = (order) => {
    const steps = [
      { status: "Order Placed", icon: <Package size={20} />, description: "Order has been placed" },
      { status: "Processing", icon: <Clock size={20} />, description: "Order is being processed" },
      { status: "Confirmed", icon: <CheckCircle size={20} />, description: "Order confirmed" },
      { status: "Packed", icon: <Package size={20} />, description: "Items packed" },
      { status: "Shipped", icon: <Truck size={20} />, description: "Shipped from warehouse" },
      { status: "Out for Delivery", icon: <Truck size={20} />, description: "Out for delivery" },
      { status: "Delivered", icon: <CheckCircle size={20} />, description: "Delivered" }
    ];

    const currentStatusIndex = steps.findIndex(step => step.status === order.status);
    
    return steps.map((step, index) => ({
      ...step,
      completed: index <= currentStatusIndex,
      current: index === currentStatusIndex
    }));
  };

  // ✅ FIXED: Use orderId field instead of _id
  const handleCancelOrder = async (orderId) => {
    if (!window.confirm("Are you sure you want to cancel this order?")) {
      return;
    }

    setCancellingOrderId(orderId);
    
    try {
      console.log("🔴 Cancelling order with orderId:", orderId);
      
      // ✅ Pass the orderId field (like "CKT_08093273_46434")
      await dispatch(cancelOrder(orderId)).unwrap();
      
      // Refresh orders after cancellation
      const userId = getUserId();
      if (userId) {
        console.log("✅ Refreshing user orders after cancellation...");
        await dispatch(fetchUserOrders(userId));
      }
    } catch (error) {
      console.error("❌ Failed to cancel order:", error);
    } finally {
      setCancellingOrderId(null);
    }
  };

  const canCancelOrder = (order) => {
    const cancelableStatuses = ["Order Placed", "Processing", "Confirmed", "Packed"];
    return cancelableStatuses.includes(order.status);
  };

  // Use props orders if available, otherwise use Redux orders
  const orders = propsOrders || reduxOrders;

  console.log("📦 Orders to display:", orders);
  console.log("📦 Orders length:", orders?.length);
  console.log("🔄 Loading state:", loading);
  console.log("❌ Error state:", error);

  // Filter orders based on search
  const filteredOrders = orders.filter(order =>
    order.orderId.toLowerCase().includes(searchOrderId.toLowerCase())
  );

  // Show loading only while fetching
  if (loading && orders.length === 0) {
    return (
      <div className="p-6">
        <div className="text-center py-12 bg-white rounded-lg shadow-sm">
          <Loader size={48} className="mx-auto text-indigo-600 mb-4 animate-spin" />
          <p className="text-gray-500 text-lg">Loading your orders...</p>
        </div>
      </div>
    );
  }

  // Don't show login message if using props
  if (!user && !propsOrders) {
    return (
      <div className="p-6">
        <div className="text-center py-12 bg-white rounded-lg shadow-sm">
          <Package size={48} className="mx-auto text-gray-400 mb-4" />
          <p className="text-gray-500 text-lg">Please log in to view your orders.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold">Track My Orders</h2>
      </div>

      {/* SUCCESS MESSAGE */}
      {success && (
        <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg mb-4">
          ✅ Order cancelled successfully!
        </div>
      )}

      {/* ERROR MESSAGE */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg mb-4">
          ❌ {error}
        </div>
      )}

      {/* Search */}
      <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Search by Order ID"
            value={searchOrderId}
            onChange={(e) => setSearchOrderId(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>
      </div>

      {/* Orders List */}
      <div className="space-y-6">
        {filteredOrders.map((order) => (
          <div key={order.orderId} className="bg-white rounded-lg shadow-sm p-6">
            {/* Order Header */}
            <div className="flex justify-between items-start mb-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  Order #{order.orderId}
                </h3>
                <p className="text-gray-500 text-sm">
                  Placed on {new Date(order.createdAt).toLocaleDateString()}
                </p>
              </div>
              <div className="text-right">
                <p className="text-lg font-semibold text-gray-900">
                  ₹{order.totalAmount.toFixed(2)}
                </p>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  order.status === "Delivered" ? "bg-green-100 text-green-800" :
                  order.status === "Cancelled" ? "bg-red-100 text-red-800" :
                  "bg-blue-100 text-blue-800"
                }`}>
                  {order.status}
                </span>
              </div>
            </div>

            {/* Order Items */}
            <div className="mb-6">
              <h4 className="font-medium text-gray-900 mb-3">Items</h4>
              <div className="space-y-2">
                {order.items.map((item, index) => (
                  <div key={index} className="flex items-center justify-between py-2">
                    <div className="flex items-center">
                      <img
                        src={item.image}
                        alt={item.title}
                        className="w-12 h-12 object-cover rounded-md mr-3"
                      />
                      <div>
                        <p className="text-sm font-medium text-gray-900">{item.title}</p>
                        <p className="text-xs text-gray-500">
                          {item.selectedSize} / {item.selectedColor} × {item.quantity}
                        </p>
                      </div>
                    </div>
                    <p className="text-sm font-medium text-gray-900">
                      ₹{(item.price * item.quantity).toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Shipping Address */}
            <div className="mb-6">
              <h4 className="font-medium text-gray-900 mb-2 flex items-center">
                <MapPin size={16} className="mr-2" />
                Shipping Address
              </h4>
              <div className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
                <p>{order.shippingAddress.street}</p>
                <p>
                  {order.shippingAddress.village}
                  {order.shippingAddress.po && `, ${order.shippingAddress.po}`}
                  {order.shippingAddress.taluk && `, ${order.shippingAddress.taluk}`}
                </p>
                <p>
                  {order.shippingAddress.district}, {order.shippingAddress.state}
                </p>
                <p>{order.shippingAddress.pincode}</p>
                <p>{order.shippingAddress.country}</p>
              </div>
            </div>

            {/* Tracking Timeline */}
            <div className="mb-6">
              <h4 className="font-medium text-gray-900 mb-4">Order Status</h4>
              <div className="space-y-4">
                {getStatusSteps(order).map((step, index) => (
                  <div key={step.status} className="flex items-start">
                    <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                      step.completed ? "bg-green-500 text-white" : "bg-gray-200 text-gray-500"
                    }`}>
                      {step.completed ? <CheckCircle size={16} /> : step.icon}
                    </div>
                    <div className="ml-4">
                      <p className={`font-medium ${
                        step.current ? "text-green-600" : step.completed ? "text-gray-900" : "text-gray-500"
                      }`}>
                        {step.status}
                      </p>
                      <p className="text-sm text-gray-500">{step.description}</p>
                      {step.current && order.statusHistory && (
                        <p className="text-xs text-gray-400 mt-1">
                          Last updated: {new Date(order.updatedAt).toLocaleString()}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Status History */}
            {order.statusHistory && order.statusHistory.length > 0 && (
              <div className="mb-6 pt-6 border-t border-gray-200">
                <h4 className="font-medium text-gray-900 mb-3">Status History</h4>
                <div className="space-y-2">
                  {order.statusHistory.map((history, index) => (
                    <div key={index} className="flex justify-between text-sm">
                      <span className="text-gray-600">{history.status}</span>
                      <span className="text-gray-400">
                        {new Date(history.timestamp).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Cancel Order Button */}
            {canCancelOrder(order) && (
              <div className="pt-4 border-t border-gray-200">
                <button
                  onClick={() => handleCancelOrder(order.orderId)}
                  disabled={cancellingOrderId === order.orderId}
                  className="w-full sm:w-auto px-6 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition duration-300"
                >
                  {cancellingOrderId === order.orderId ? "Cancelling..." : "Cancel Order"}
                </button>
              </div>
            )}
          </div>
        ))}

        {filteredOrders.length === 0 && !loading && (
          <div className="text-center py-12 bg-white rounded-lg shadow-sm">
            <Package size={48} className="mx-auto text-gray-400 mb-4" />
            <p className="text-gray-500 text-lg">
              {searchOrderId ? "No orders found matching your search" : "No orders found"}
            </p>
            <p className="text-gray-400 mt-2">
              {searchOrderId ? "Try searching with a different Order ID" : "Your orders will appear here once you place them"}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default TrackMyOrder;