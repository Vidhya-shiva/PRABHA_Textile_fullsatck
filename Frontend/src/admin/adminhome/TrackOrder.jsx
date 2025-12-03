import React, { useState, useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Package, Search, Filter, Edit, Truck, CheckCircle, Clock, Loader, RefreshCw } from "lucide-react";
import { fetchAllOrders, updateOrderStatus, clearOrderSuccess } from "../../redux/slices/orderSlice";

const TrackOrder = () => {
  const dispatch = useDispatch();
  
  // ✅ Safe array destructuring with fallback
  const { 
    orders: reduxOrders = [],
    loading = false, 
    error = null, 
    success = false 
  } = useSelector((state) => state.order || {});
  
  const orders = Array.isArray(reduxOrders) ? reduxOrders : [];

  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [newStatus, setNewStatus] = useState("");
  const [statusNote, setStatusNote] = useState("");
  const [lastFetchTime, setLastFetchTime] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // ✅ OPTIMIZATION 1: Fetch only once on mount
  useEffect(() => {
    if (orders.length === 0 && !loading) {
      console.log("📦 Initial fetch of orders...");
      dispatch(fetchAllOrders());
      setLastFetchTime(Date.now());
    }
  }, [dispatch, orders.length, loading]);

  // ✅ OPTIMIZATION 2: Slower auto-refresh (60 seconds instead of 10)
  // Only when page is visible and modal is closed
  useEffect(() => {
    if (isModalOpen) return;

    const intervalId = setInterval(() => {
      // Check if page is visible
      if (!document.hidden) {
        console.log("🔄 Auto-refreshing admin orders (60s interval)...");
        dispatch(fetchAllOrders());
        setLastFetchTime(Date.now());
      }
    }, 60000); // Changed from 10000 to 60000 (60 seconds)

    return () => clearInterval(intervalId);
  }, [dispatch, isModalOpen]);

  // Clear success message
  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => {
        dispatch(clearOrderSuccess());
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [success, dispatch]);

  // ✅ OPTIMIZATION 3: Manual refresh with debounce
  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    await dispatch(fetchAllOrders());
    setLastFetchTime(Date.now());
    setTimeout(() => setIsRefreshing(false), 500);
  };

  // ✅ OPTIMIZATION 4: Memoized filtering (prevents re-computation on every render)
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesSearch =
        order?.orderId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order?.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order?.shippingAddress?.phone?.includes(searchTerm);

      const matchesFilter =
        filterStatus === "All" || order?.status === filterStatus;

      return matchesSearch && matchesFilter;
    });
  }, [orders, searchTerm, filterStatus]);

  // ✅ FIXED: Status update with immediate refresh
  const handleUpdateStatus = async () => {
    if (!selectedOrder || !newStatus) {
      alert("Please select a status");
      return;
    }

    try {
      console.log("🔄 Updating order status:", {
        orderId: selectedOrder.orderId,
        newStatus,
        note: statusNote
      });

      // ✅ Step 1: Update status on backend
      const result = await dispatch(
        updateOrderStatus({
          orderId: selectedOrder.orderId,
          status: newStatus,
          note: statusNote || `Status updated to ${newStatus}`,
        })
      ).unwrap();

      console.log("✅ Status update successful:", result);

      // ✅ Step 2: Close modal first
      setIsModalOpen(false);
      setSelectedOrder(null);
      setNewStatus("");
      setStatusNote("");

      // ✅ Step 3: Force immediate refresh of orders
      console.log("🔄 Forcing immediate refresh...");
      await dispatch(fetchAllOrders()).unwrap();
      console.log("✅ Orders refreshed successfully");

      // ✅ Step 4: Show success message AFTER data is refreshed
      alert(`Order status updated to ${newStatus} successfully!`);
      
    } catch (error) {
      console.error("❌ Failed to update status:", error);
      alert(`Failed to update status: ${error.message || error}`);
      // Keep modal open on error
    }
  };

  const openModal = (order) => {
    setSelectedOrder(order);
    setNewStatus(order.status);
    setStatusNote("");
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedOrder(null);
    setNewStatus("");
    setStatusNote("");
  };

  const getStatusColor = (status) => {
    const colors = {
      "Order Placed": "bg-yellow-100 text-yellow-800",
      "Processing": "bg-blue-100 text-blue-800",
      "Confirmed": "bg-cyan-100 text-cyan-800",
      "Packed": "bg-indigo-100 text-indigo-800",
      "Shipped": "bg-purple-100 text-purple-800",
      "Out for Delivery": "bg-orange-100 text-orange-800",
      "Delivered": "bg-green-100 text-green-800",
      "Cancelled": "bg-red-100 text-red-800",
    };
    return colors[status] || "bg-gray-100 text-gray-800";
  };

  const getStatusIcon = (status) => {
    const icons = {
      "Order Placed": Clock,
      "Processing": Loader,
      "Confirmed": CheckCircle,
      "Packed": Package,
      "Shipped": Truck,
      "Out for Delivery": Truck,
      "Delivered": CheckCircle,
      "Cancelled": Package,
    };
    const Icon = icons[status] || Package;
    return <Icon size={16} />;
  };

  // ✅ Format last fetch time
  const getLastFetchText = () => {
    if (!lastFetchTime) return "Never";
    const seconds = Math.floor((Date.now() - lastFetchTime) / 1000);
    if (seconds < 60) return `${seconds}s ago`;
    const minutes = Math.floor(seconds / 60);
    return `${minutes}m ago`;
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Package size={32} className="text-blue-600" />
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Order Tracking</h1>
              <p className="text-gray-600">Manage and track all orders</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-600">Total Orders</p>
            <p className="text-2xl font-bold text-blue-600">{orders.length}</p>
            <button
              onClick={handleManualRefresh}
              disabled={isRefreshing}
              className="mt-2 flex items-center gap-2 px-3 py-1 text-sm bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors disabled:opacity-50"
            >
              <RefreshCw size={14} className={isRefreshing ? "animate-spin" : ""} />
              {isRefreshing ? "Refreshing..." : `Refresh (${getLastFetchText()})`}
            </button>
          </div>
        </div>
      </div>

      {/* Success Message */}
      {success && (
        <div className="max-w-7xl mx-auto mb-4">
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center gap-2">
            <CheckCircle size={20} className="text-green-600" />
            <p className="text-green-800 font-medium">Order status updated successfully!</p>
          </div>
        </div>
      )}

      {/* Search and Filter Bar */}
      <div className="max-w-7xl mx-auto mb-6">
        <div className="bg-white rounded-lg shadow-sm p-4">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Search by Order ID, Customer Name, or Phone..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Filter */}
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="pl-10 pr-8 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none bg-white cursor-pointer min-w-[150px]"
              >
                <option value="All">All Status</option>
                <option value="Order Placed">Order Placed</option>
                <option value="Processing">Processing</option>
                <option value="Confirmed">Confirmed</option>
                <option value="Packed">Packed</option>
                <option value="Shipped">Shipped</option>
                <option value="Out for Delivery">Out for Delivery</option>
                <option value="Delivered">Delivered</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Orders List */}
      <div className="max-w-7xl mx-auto">
        {loading && orders.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <Loader className="animate-spin mx-auto mb-4 text-blue-600" size={48} />
            <p className="text-gray-600">Loading orders...</p>
            <p className="text-sm text-gray-500 mt-2">This may take a moment</p>
          </div>
        ) : error ? (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <Package className="mx-auto mb-4 text-red-600" size={48} />
            <p className="text-red-600 font-medium mb-2">Error loading orders</p>
            <p className="text-gray-600 mb-4">{error}</p>
            <button
              onClick={handleManualRefresh}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Try Again
            </button>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <Package className="mx-auto mb-4 text-gray-400" size={48} />
            <p className="text-gray-600">
              {searchTerm || filterStatus !== "All" 
                ? "No orders match your filters" 
                : "No orders found"}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map((order) => (
              <div
                key={order._id || order.orderId}
                className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="p-6">
                  {/* Order Header */}
                  <div className="flex flex-col md:flex-row md:items-center justify-between mb-4 gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-bold text-gray-900">
                          {order?.orderId || 'N/A'}
                        </h3>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${getStatusColor(order?.status)}`}>
                          {getStatusIcon(order?.status)}
                          {order?.status || 'Unknown'}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600">
                        Ordered on {order?.createdAt ? new Date(order.createdAt).toLocaleDateString() : 'N/A'}
                      </p>
                    </div>
                    <button
                      onClick={() => openModal(order)}
                      className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      <Edit size={16} />
                      Update Status
                    </button>
                  </div>

                  {/* Customer Info */}
                  <div className="grid md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-sm font-medium text-gray-700 mb-1">Customer</p>
                      <p className="text-gray-900">{order?.customerName || 'N/A'}</p>
                      <p className="text-sm text-gray-600">{order?.shippingAddress?.phone || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-700 mb-1">Shipping Address</p>
                      <p className="text-gray-900 text-sm">
                        {order?.shippingAddress?.address || 'N/A'}<br />
                        {order?.shippingAddress?.city || ''}, {order?.shippingAddress?.state || ''} {order?.shippingAddress?.pincode || ''}
                      </p>
                    </div>
                  </div>

                  {/* Items Summary - Collapsed by default for performance */}
                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-2">
                      Items ({order?.items?.length || 0}) - Total: ₹{(order?.totalAmount || 0).toFixed(2)}
                    </p>
                  </div>

                  {/* Status Notes - Show only latest */}
                  {order?.statusHistory && order.statusHistory.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <p className="text-sm font-medium text-gray-700 mb-2">Latest Update</p>
                      {(() => {
                        const latest = order.statusHistory[order.statusHistory.length - 1];
                        return (
                          <div className="text-sm text-gray-600">
                            <span className="font-medium">{latest?.status || 'N/A'}</span>
                            {latest?.note && ` - ${latest.note}`}
                            <span className="text-xs text-gray-500 ml-2">
                              ({latest?.timestamp ? new Date(latest.timestamp).toLocaleString() : 'N/A'})
                            </span>
                          </div>
                        );
                      })()}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Update Status Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Update Order Status</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Order ID
                </label>
                <input
                  type="text"
                  value={selectedOrder?.orderId || ''}
                  disabled
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  New Status
                </label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Order Placed">Order Placed</option>
                  <option value="Processing">Processing</option>
                  <option value="Confirmed">Confirmed</option>
                  <option value="Packed">Packed</option>
                  <option value="Shipped">Shipped</option>
                  <option value="Out for Delivery">Out for Delivery</option>
                  <option value="Delivered">Delivered</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Note (Optional)
                </label>
                <textarea
                  value={statusNote}
                  onChange={(e) => setStatusNote(e.target.value)}
                  placeholder="Add a note about this status change..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  rows="3"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={closeModal}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleUpdateStatus}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Update Status
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TrackOrder;