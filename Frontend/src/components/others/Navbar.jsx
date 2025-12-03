import React, { useState, useRef, useEffect } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { fetchNavItems, mergeNavItems } from "../../redux/slices/navSlice";
import { fetchCartCount, fetchCart } from "../../redux/slices/cartSlice";
import SearchBar from "../minions/SearchBar";
import logo from "../../assets/images/logo.png";
import { gsap } from "gsap";
import QuoteBanner from "./QuoteBanner";
import { logout } from "../../redux/slices/authSlice";

const Navbar = () => {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const quoteRef = useRef(null);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const cartFetchedRef = useRef(false);
  const userIdRef = useRef(null);

  // Get auth state from Redux
  const { user, token } = useSelector((state) => state.auth);
  const isAuthenticated = !!(user && token);

  // Get nav items from Redux
  const { navItems, loading } = useSelector((state) => state.nav);

  // Get cart state from Redux
  const { cartCount, cart } = useSelector((state) => state.cart);

  // Default menu structure
  const defaultMenu = [
    { name: "Home", path: "/", dropdown: false },
    { name: "Collection", path: "/collection", dropdown: false },
    { name: "Prabha Hot Collection", path: "/prabhaHotCollection", dropdown: false },
    { name: "New Arrivals", path: "/newarrivals", dropdown: false },
    {
      name: "Below 499",
      path: "/below499",
      dropdown: true,
      children: [
        { name: "Between 501 To 1000", path: "/price-range/501-1000" },      // ✅ Fixed
        { name: "Between 1001 To 2000", path: "/price-range/1001-2000" },    // ✅ Fixed
        { name: "Above 2000", path: "/price-range/above-2000" },             // ✅ Fixed
      ],
    },
    { name: "Offers", path: "/offers", dropdown: false },
  ];

  // Get userId
  const getUserId = () => {
    if (!user) return null;
    return user.phoneNumber || user.phone || user.id || user._id || null;
  };

  const userId = getUserId();

  // ✅ FIX 1: Fetch nav items ONCE on mount
  useEffect(() => {
    const initializeNavItems = async () => {
      try {
        const result = await dispatch(fetchNavItems()).unwrap();
        dispatch(mergeNavItems({
          backendItems: result,
          defaultItems: defaultMenu
        }));
      } catch (error) {
        console.log("⚠️ Failed to fetch nav items, using defaults");
        dispatch(mergeNavItems({
          backendItems: [],
          defaultItems: defaultMenu
        }));
      }
    };

    initializeNavItems();
  }, [dispatch]);

  // ✅ FIX 2: Listen for navbar updates from Admin
  useEffect(() => {
    const handleNavbarUpdate = async (event) => {
      console.log("🔔 Navbar: Received update event from Admin");

      try {
        // Force fresh fetch with timestamp to bypass cache
        const result = await dispatch(fetchNavItems()).unwrap();

        dispatch(mergeNavItems({
          backendItems: result,
          defaultItems: defaultMenu
        }));

        console.log("✅ Navbar: Refreshed with new data");
      } catch (error) {
        console.error("❌ Navbar: Failed to refresh:", error);
      }
    };

    window.addEventListener('navbarUpdated', handleNavbarUpdate);

    return () => {
      window.removeEventListener('navbarUpdated', handleNavbarUpdate);
    };
  }, [dispatch]);

  // Fetch cart only when user changes or on first mount
  useEffect(() => {
    const userChanged = userIdRef.current !== userId;

    if (userId && (userChanged || !cartFetchedRef.current)) {
      console.log("🔄 Navbar: Initial cart fetch for userId:", userId);

      userIdRef.current = userId;
      cartFetchedRef.current = true;

      dispatch(fetchCart(userId));
      dispatch(fetchCartCount(userId));
    } else if (!userId && userIdRef.current) {
      console.log("🚪 Navbar: User logged out, clearing refs");
      userIdRef.current = null;
      cartFetchedRef.current = false;
    }
  }, [userId, dispatch]);

  // Debounced cart update listener
  useEffect(() => {
    if (!userId) return;

    let updateTimeout = null;

    const handleCartUpdate = () => {
      console.log("🔔 Navbar: Cart update event received");

      if (updateTimeout) {
        clearTimeout(updateTimeout);
      }

      updateTimeout = setTimeout(() => {
        console.log("🔄 Navbar: Fetching updated cart data");
        dispatch(fetchCart(userId));
        dispatch(fetchCartCount(userId));
      }, 300);
    };

    window.addEventListener("cartUpdated", handleCartUpdate);

    return () => {
      if (updateTimeout) {
        clearTimeout(updateTimeout);
      }
      window.removeEventListener("cartUpdated", handleCartUpdate);
    };
  }, [userId, dispatch]);

  // Quote animation
  useEffect(() => {
    if (quoteRef.current && navItems.length > 0) {
      const quoteWidth = quoteRef.current.scrollWidth;
      gsap.set(quoteRef.current, { x: 0 });
      const animation = gsap.to(quoteRef.current, {
        x: -quoteWidth / 2,
        duration: 20,
        ease: "none",
        repeat: -1,
      });
      return () => animation.kill();
    }
  }, [navItems]);

  // Scroll handler
  useEffect(() => {
    const scrollHandler = () => {
      const shouldShowScrollTop = window.scrollY > 250;
      const hasScrolled = window.scrollY > 10;

      setShowScrollTop(shouldShowScrollTop);
      if (hasScrolled !== isScrolled) {
        setIsScrolled(hasScrolled);
      }
    };
    window.addEventListener("scroll", scrollHandler);
    return () => window.removeEventListener("scroll", scrollHandler);
  }, [isScrolled]);

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });
  const toggleSearch = () => setIsSearchOpen(!isSearchOpen);
  const toggleMobileMenu = () => setMobileMenuOpen(!mobileMenuOpen);

  const handleNavClick = (path) => {
    navigate(path);
    setMobileMenuOpen(false);
  };

  const handleLogout = () => {
    dispatch(logout());
    setMobileMenuOpen(false);
    navigate("/");
    cartFetchedRef.current = false;
    userIdRef.current = null;
  };

  const handleAuthClick = () => {
    if (!isAuthenticated) {
      navigate("/login");
    }
    setMobileMenuOpen(false);
  };

  const displayCartCount = cart?.items?.length || 0;

  if (loading && navItems.length === 0) {
    return (
      <nav className="w-full h-[100px] relative bg-white z-50 shadow-md">
        <div className="flex items-center justify-center h-full">
          <div className="text-gray-500">Loading navigation...</div>
        </div>
      </nav>
    );
  }

  return (
    <nav className={`w-full h-[100px] relative bg-slate-500 z-50 sticky top-0 transition-shadow duration-300 ${isScrolled ? 'shadow-lg' : 'shadow-sm'}`}>
      <QuoteBanner />

      <div className="bg-white/95 backdrop-blur-md border-b border-gray-100 h-full">
        <div className="max-w-7xl mx-auto flex items-center justify-between h-full px-4 sm:px-6">
          {/* Left */}
          <div className="flex items-center space-x-4">
            <button
              className="md:hidden p-2 rounded-md hover:bg-gray-100 transition-colors duration-200"
              onClick={toggleMobileMenu}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6 text-gray-700"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                {mobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>

            <NavLink to="/" className="flex items-center transform hover:scale-105 transition-transform duration-200">
              <img src={logo} alt="Logo" className="w-36 h-auto" />
            </NavLink>
          </div>

          {/* Desktop NAV */}
          <div className="hidden md:flex items-center space-x-8">
            {navItems.map((item, idx) =>
              !item.dropdown ? (
                <button
                  key={idx}
                  onClick={() => handleNavClick(item.path)}
                  className="font-semibold text-gray-700 hover:text-red-600 py-2 px-1 relative group transition-colors duration-200"
                >
                  {item.name}
                  <span className="absolute bottom-0 left-0 w-full h-0.5 bg-red-600 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></span>
                </button>
              ) : (
                <div key={idx} className="relative group">
                  <button
                    onClick={() => handleNavClick(item.path)}
                    className="font-semibold text-gray-700 hover:text-red-600 py-2 px-1 relative group transition-colors duration-200"
                  >
                    {item.name}
                    <span className="absolute bottom-0 left-0 w-full h-0.5 bg-red-600 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></span>
                  </button>

                  <div className="absolute left-0 mt-3 w-56 bg-white shadow-xl rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 z-50 transform group-hover:translate-y-0 translate-y-2">
                    {item.children?.map((child, i) => (
                      <button
                        key={i}
                        onClick={() => handleNavClick(child.path)}
                        className="block w-full text-left px-4 py-3 hover:bg-red-50 text-gray-700 transition-colors duration-200 first:rounded-t-lg last:rounded-b-lg"
                      >
                        {child.name}
                      </button>
                    ))}
                  </div>
                </div>
              )
            )}
          </div>

          {/* Right icons */}
          <div className="flex items-center space-x-2">
            <button
              onClick={toggleSearch}
              className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-full transition-all duration-200"
              title="Search"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </button>

            <div className="relative group">
              <button
                onClick={handleAuthClick}
                className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-full md:flex hidden items-center transition-all duration-200"
                title={isAuthenticated ? "My Account" : "Login"}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                {isAuthenticated && user && (
                  <span className="ml-1 text-sm font-medium">
                    Hi, {user.name?.split(" ")[0]}
                  </span>
                )}
              </button>

              {isAuthenticated && user && (
                <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 z-50">
                  <div className="absolute -top-2 right-4 w-0 h-0 border-l-8 border-l-transparent border-r-8 border-r-transparent border-b-8 border-b-white"></div>
                  <div className="p-3 border-b border-gray-100">
                    <p className="text-sm font-medium text-gray-900">{user.name}</p>
                    <p className="text-xs text-gray-500">{user.phone}</p>
                  </div>

                  <button
                    onClick={() => handleNavClick("/account")}
                    className="w-full text-left px-4 py-2 text-sm hover:bg-gray-50 transition-colors duration-200"
                  >
                    My Account
                  </button>

                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors duration-200"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>

            <button
              onClick={() => handleNavClick("/cart")}
              className="relative p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-full md:block hidden transition-all duration-200"
              title="Your Cart"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.3 2.3c-.6.6-.2 1.7.7 1.7H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>

              {displayCartCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[20px] h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center border-2 border-white animate-pulse">
                  {displayCartCount > 99 ? "99+" : displayCartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {isSearchOpen && (
        <div className="bg-white shadow-lg border-b border-gray-100 py-4 px-4 sm:px-6 transition-all duration-300 ease-out">
          <div className="max-w-3xl mx-auto">
            <SearchBar variant="expanded" />
          </div>
        </div>
      )}

      {mobileMenuOpen && (
        <div className="md:hidden bg-white shadow-lg border-t border-gray-100 px-6 py-4 space-y-1 max-h-[80vh] overflow-y-auto fixed top-[100px] left-0 w-full h-full transform transition-transform duration-300 ease-out origin-top">
          {navItems.map((item, idx) =>
            !item.dropdown ? (
              <button
                key={idx}
                onClick={() => handleNavClick(item.path)}
                className="block w-full py-3 px-4 text-left hover:bg-red-50 rounded-lg transition-colors duration-200"
              >
                {item.name}
              </button>
            ) : (
              <div key={idx} className="w-full">
                <button
                  onClick={() => handleNavClick(item.path)}
                  className="block w-full py-3 px-4 text-left hover:bg-red-50 rounded-lg font-medium transition-colors duration-200"
                >
                  {item.name}
                </button>

                <div className="ml-4 mt-2 space-y-2">
                  {item.children?.map((child, i) => (
                    <button
                      key={i}
                      onClick={() => handleNavClick(child.path)}
                      className="block w-full py-2 px-4 text-left bg-gray-50 hover:bg-gray-100 rounded-lg text-gray-700 transition-colors duration-200"
                    >
                      {child.name}
                    </button>
                  ))}
                </div>
              </div>
            )
          )}

          {/* Mobile user controls */}
          <div className="border-t border-gray-200 mt-4 pt-4">
            {isAuthenticated && user ? (
              <>
                <div className="px-4 py-2 mb-2">
                  <p className="text-sm font-medium">{user.name}</p>
                  <p className="text-xs text-gray-500">{user.phone}</p>
                </div>

                <button
                  onClick={() => handleNavClick("/account")}
                  className="flex items-center w-full py-3 px-4 text-left hover:bg-red-50 rounded-lg transition-colors duration-200"
                >
                  My Account
                </button>

                <button
                  onClick={handleLogout}
                  className="flex items-center w-full py-3 px-4 text-left text-red-600 hover:bg-red-50 rounded-lg transition-colors duration-200"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => handleNavClick("/login")}
                  className="flex items-center w-full py-3 px-4 text-left hover:bg-red-50 rounded-lg transition-colors duration-200"
                >
                  Login
                </button>

                <button
                  onClick={() => handleNavClick("/signup")}
                  className="flex items-center w-full py-3 px-4 text-left hover:bg-red-50 rounded-lg transition-colors duration-200"
                >
                  Sign Up
                </button>
              </>
            )}

            <button
              onClick={() => handleNavClick("/cart")}
              className="flex items-center w-full py-3 px-4 text-left hover:bg-red-50 rounded-lg transition-colors duration-200"
            >
              Cart {displayCartCount > 0 && `(${displayCartCount})`}
            </button>
          </div>
        </div>
      )}

      {showScrollTop && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-6 right-6 bg-red-600 text-white p-3 rounded-full shadow-lg hover:bg-red-700 hover:shadow-xl z-[9999] transition-all duration-300 hover:rotate-12"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
          </svg>
        </button>
      )}
    </nav>
  );
};

export default Navbar;