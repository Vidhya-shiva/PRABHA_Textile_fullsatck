// src/components/adminpages/AdminPage.jsx
import React, { useState } from "react";
import {
  ListOrdered,
  PackagePlus,
  FileText,
  ImagePlus,
  Crown,
  LogOut,
  Settings,
  Video,
  Truck,
  Tag,
  PlusCircle,
} from "lucide-react";

import GlobalProducts from "./adminhome/GlobalProducts";
import ProductInput from "./adminhome/ProductInput";
import InstructionInput from "./adminhome/InstructionInput";
import BestSelling from "./adminhome/BestSelling";
import HomeBanner from "./adminhome/HomeBanner";
import AdminCollections from "./adminhome/AdminCollections";
import MediaUploader from "./adminhome/MediaUploader";
import TrackOrder from "./adminhome/TrackOrder";
import QuoteInput from "./adminhome/QuoteInput";
import AdminOffers from "./adminhome/AdminOffers";
import AdminNavbar from "./adminhome/others/AdminNavbar";

const AdminPage = () => {
  const [activePage, setActivePage] = useState("products");
  // ✅ ADD THIS STATE TO STORE SELECTED PRODUCT ID
  const [selectedProductId, setSelectedProductId] = useState(null);

  const renderContent = () => {
    switch (activePage) {
      case "add-product":
        return <ProductInput setActivePage={setActivePage} />;
      case "edit-product":
        // ✅ PASS selectedProductId TO ProductInput
        return (
          <ProductInput 
            editMode={true} 
            setActivePage={setActivePage} 
            selectedProductId={selectedProductId}
          />
        );
      case "add-instruction":
        return <InstructionInput />;
      case "best-selling":
        return <BestSelling />;
      case "add-banner":
        return <HomeBanner />;
      case "admin-control":
        return <AdminCollections />;
      case "media-uploader":
        return <MediaUploader />;
      case "track-orders":
        return <TrackOrder />;
      case "add-quote":
        return <QuoteInput />;
      case "admin-navbar":
        return <AdminNavbar />;
      case "offers":
        return <AdminOffers />;
      default:
        // ✅ PASS setSelectedProductId TO GlobalProducts
        return (
          <GlobalProducts 
            setActivePage={setActivePage} 
            setSelectedProductId={setSelectedProductId}
          />
        );
    }
  };

  return (
    <div className="min-h-screen flex bg-gray-100 py-10">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 shadow-md flex flex-col">
        <div className="p-6 border-b border-gray-200">
          <h1 className="text-2xl font-bold text-indigo-700 tracking-tight">
            Admin Panel
          </h1>
          <p className="text-xs text-gray-500 mt-1">PrabaTex</p>
        </div>

        <nav className="flex-1 overflow-y-auto">
          <ul className="p-4 space-y-2 text-sm font-medium text-gray-700">
            <SidebarItem
              icon={<ListOrdered className="w-5 h-5" />}
              label="All Products"
              active={activePage === "products"}
              onClick={() => setActivePage("products")}
            />

            <SidebarItem
              icon={<PackagePlus className="w-5 h-5" />}
              label="Add Product"
              active={activePage === "add-product"}
              onClick={() => setActivePage("add-product")}
            />

            <SidebarItem
              icon={<FileText className="w-5 h-5" />}
              label="Add Instruction"
              active={activePage === "add-instruction"}
              onClick={() => setActivePage("add-instruction")}
            />

            <SidebarItem
              icon={<Crown className="w-5 h-5" />}
              label="Best Selling"
              active={activePage === "best-selling"}
              onClick={() => setActivePage("best-selling")}
            />

            <SidebarItem
              icon={<ImagePlus className="w-5 h-5" />}
              label="Add Banner"
              active={activePage === "add-banner"}
              onClick={() => setActivePage("add-banner")}
            />

            <SidebarItem
              icon={<Settings className="w-5 h-5" />}
              label="Admin Control"
              active={activePage === "admin-control"}
              onClick={() => setActivePage("admin-control")}
            />

            <SidebarItem
              icon={<Video className="w-5 h-5" />}
              label="Media Uploader"
              active={activePage === "media-uploader"}
              onClick={() => setActivePage("media-uploader")}
            />

            <SidebarItem
              icon={<Truck className="w-5 h-5" />}
              label="Track Orders"
              active={activePage === "track-orders"}
              onClick={() => setActivePage("track-orders")}
            />

            <SidebarItem
              icon={<FileText className="w-5 h-5" />}
              label="Navbar Quotes"
              active={activePage === "add-quote"}
              onClick={() => setActivePage("add-quote")}
            />
            <SidebarItem
              icon={<Settings className="w-5 h-5" />}
              label="Navbar Manager"
              active={activePage === "admin-navbar"}
              onClick={() => setActivePage("admin-navbar")}
            />

            <SidebarItem
              icon={<Tag className="w-5 h-5" />}
              label="Offers Control"
              active={activePage === "offers"}
              onClick={() => setActivePage("offers")}
            />
          </ul>
        </nav>

        <div className="p-4 border-t border-gray-200">
          <button className="flex items-center gap-2 w-full px-4 py-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all">
            <LogOut className="w-5 h-5" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">{renderContent()}</main>
    </div>
  );
};

const SidebarItem = ({ icon, label, active, onClick }) => (
  <li>
    <button
      onClick={onClick}
      className={`flex items-center gap-3 w-full px-4 py-2.5 rounded-lg transition-all ${
        active
          ? "bg-indigo-600 text-white shadow-md"
          : "hover:bg-indigo-50 text-gray-700"
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  </li>
);

export default AdminPage;