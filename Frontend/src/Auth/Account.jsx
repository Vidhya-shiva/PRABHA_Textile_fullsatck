import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useLocation } from "react-router-dom";
import {
  User,
  LogOut,
  ShoppingBag,
  MapPin,
  Truck,
  Heart,
  Settings,
  Shield,
  Bell,
  Menu,
  X,
  ChevronRight,
} from "lucide-react";

import { logout, clearError } from "../redux/slices/authSlice";
import Profile from "./account/Profile";
import MyOrders from "./account/MyOrders";
import Address from "./account/Address";
import TrackMyOrder from "./account/TrackMyOrder";
import WishlistTab from "./account/WishlistTab";

const Account = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const { user, loading } = useSelector((state) => state.auth);
  const [activeTab, setActiveTab] = useState("profile");
  const [userData, setUserData] = useState({
    orders: [],
    addresses: [],
    wishlist: [],
  });
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // ✅ Set active tab from navigation state
  useEffect(() => {
    const requestedTab = location?.state?.tab;
    if (requestedTab) {
      setActiveTab(requestedTab);
      // Clear the navigation state
      navigate(location.pathname, { replace: true });
    }
  }, [location, navigate]);

  // ✅ Redirect if not authenticated
  useEffect(() => {
    if (!loading && !user) {
      navigate("/login");
    }
  }, [user, loading, navigate]);

  // ✅ Load user-specific data from localStorage
  useEffect(() => {
    if (!user?.id) return;

    const orders = JSON.parse(
      localStorage.getItem(`orders_${user.id}`) || "[]"
    );
    const addresses = JSON.parse(
      localStorage.getItem(`addresses_${user.id}`) || "[]"
    );
    const wishlist = JSON.parse(
      localStorage.getItem(`wishlist_${user.id}`) || "[]"
    );

    setUserData({ orders, addresses, wishlist });
  }, [user]);

  // ✅ Handle logout
  const handleLogout = () => {
    dispatch(logout());
    navigate("/");
  };

  // ✅ Clear errors when changing tabs
  const handleTabChange = (tab) => {
    setActiveTab(tab);
    dispatch(clearError());
    setIsMobileMenuOpen(false); // Close mobile menu on tab change
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
          <p className="text-gray-600">Loading your account...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null; // Will redirect in useEffect
  }

  const navigationTabs = [
    {
      key: "profile",
      icon: <User size={20} />,
      label: "Profile",
      description: "Manage your personal information",
    },
    {
      key: "orders",
      icon: <ShoppingBag size={20} />,
      label: "My Orders",
      description: "View your order history",
      badge: userData.orders.filter(
        (order) => order.status === "pending" || order.status === "processing"
      ).length,
    },
    {
      key: "track",
      icon: <Truck size={20} />,
      label: "Track Order",
      description: "Track your recent orders",
    },
    {
      key: "addresses",
      icon: <MapPin size={20} />,
      label: "Addresses",
      description: "Manage your delivery addresses",
      badge: userData.addresses.length,
    },
    {
      key: "wishlist",
      icon: <Heart size={20} />,
      label: "Wishlist",
      description: "Your saved items",
      badge: userData.wishlist.length > 0 ? userData.wishlist.length : null,
    },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case "profile":
        return <Profile />;
      case "orders":
        return <MyOrders orders={userData.orders} />;
      case "track":
        return <TrackMyOrder />;
      case "addresses":
        return <Address addresses={userData.addresses} />;
      case "wishlist":
        return <WishlistTab wishlist={userData.wishlist} />;
      default:
        return <Profile />;
    }
  };

  // Mobile Header with Menu Button
  const MobileHeader = () => (
    <div className="lg:hidden bg-gradient-to-r from-red-600 to-red-700 px-4 py-4 text-white">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-red-500 rounded-full flex items-center justify-center">
            <User size={20} />
          </div>
          <div>
            <h1 className="text-lg font-bold truncate max-w-[150px]">
              {user.name}
            </h1>
            <p className="text-red-100 text-sm">{user.phone}</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <div className="text-right">
            <p className="text-red-100 text-xs">Points</p>
            <p className="text-lg font-bold">1,250</p>
          </div>
        </div>
      </div>
    </div>
  );

  // Desktop Header
  const DesktopHeader = () => (
    <div className="hidden lg:block bg-gradient-to-r from-red-600 to-red-700 px-6 py-12 text-white">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between">
          <div className="flex items-center space-x-4 mb-4 md:mb-0">
            <div className="w-20 h-20 bg-red-500 rounded-full flex items-center justify-center shadow-lg">
              <User size={32} />
            </div>
            <div>
              <h1 className="text-3xl font-bold">{user.name}</h1>
              <p className="text-red-100 text-lg">{user.phone}</p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            {/* <div className="text-right">
              <p className="text-red-100">Loyalty Points</p>
              <p className="text-2xl font-bold">1,250</p>
            </div> */}
            {/* <div className="w-12 h-12 bg-red-500 rounded-full flex items-center justify-center">
              <Shield size={20} />
            </div> */}
          </div>
        </div>
      </div>
    </div>
  );

  // Mobile Tab Bar (Bottom Navigation)
  const MobileTabBar = () => (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200">
      <div className="flex justify-around items-center p-2">
        {navigationTabs.slice(0, 5).map((tab) => (
          <button
            key={tab.key}
            onClick={() => handleTabChange(tab.key)}
            className={`flex flex-col items-center p-2 rounded-lg transition-colors flex-1 mx-1 ${
              activeTab === tab.key ? "text-red-600 bg-red-50" : "text-gray-600"
            }`}
          >
            <div className="relative">
              {tab.icon}
              {tab.badge !== null && tab.badge > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  {tab.badge}
                </span>
              )}
            </div>
            <span className="text-xs mt-1 truncate w-full text-center">
              {tab.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 pb-16 lg:pb-0">
      {" "}
      {/* Added padding for mobile bottom nav */}
      {/* Headers */}
      <MobileHeader />
      <DesktopHeader />
      {/* Main Content */}
      <div className="max-w-7xl mx-auto py-4 lg:py-8 px-3 sm:px-4 lg:px-8">
        <div className="flex flex-col lg:flex-row gap-4 lg:gap-8">
          {/* Sidebar Navigation - Desktop Only */}
          <div className="hidden lg:block lg:w-1/4">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden sticky top-8">
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900">Account</h2>
                <p className="text-sm text-gray-600 mt-1">
                  Manage your account settings
                </p>
              </div>

              <nav className="p-4 space-y-1">
                {navigationTabs.map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => handleTabChange(tab.key)}
                    className={`w-full text-left p-3 rounded-lg transition-all duration-200 ${
                      activeTab === tab.key
                        ? "bg-red-50 text-red-700 border border-red-200"
                        : "text-gray-700 hover:bg-gray-50 hover:text-gray-900"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div
                          className={`p-1 rounded-lg ${
                            activeTab === tab.key
                              ? "text-red-600"
                              : "text-gray-400"
                          }`}
                        >
                          {tab.icon}
                        </div>
                        <div>
                          <div className="font-medium text-sm">{tab.label}</div>
                          <div className="text-xs text-gray-500">
                            {tab.description}
                          </div>
                        </div>
                      </div>
                      {tab.badge !== null && tab.badge > 0 && (
                        <span
                          className={`text-xs font-medium px-2 py-1 rounded-full ${
                            activeTab === tab.key
                              ? "bg-red-100 text-red-700"
                              : "bg-gray-200 text-gray-700"
                          }`}
                        >
                          {tab.badge}
                        </span>
                      )}
                    </div>
                  </button>
                ))}

                {/* Logout Button */}
                <button
                  onClick={handleLogout}
                  className="w-full text-left p-3 rounded-lg text-red-600 hover:bg-red-50 transition-all duration-200 mt-4 border border-red-200"
                >
                  <div className="flex items-center space-x-3">
                    <div className="p-1 rounded-lg">
                      <LogOut size={20} />
                    </div>
                    <span className="font-medium">Logout</span>
                  </div>
                </button>
              </nav>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="w-full lg:w-3/4">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 min-h-[500px] lg:min-h-[600px]">
              {renderContent()}
            </div>
          </div>
        </div>
      </div>
      {/* Mobile Bottom Navigation */}
      <MobileTabBar />
    </div>
  );
};

export default Account;