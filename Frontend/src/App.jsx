// App.jsx
import React, { useState } from "react";
import { BrowserRouter as Router } from "react-router-dom";
import RoutesList from "./routes";
import Navbar from "./components/others/Navbar";
import Footer from "./components/others/Footer";
import ScrollToTop from "./components/minions/ScrollToTop";
import { store } from "./redux/store"; // Named import
import { Provider } from "react-redux";

const App = () => {
  return (
  <Provider store={store}>  
    <Router>
      <div className="flex flex-col min-h-screen bg-white">
        <ScrollToTop />
        {/* Pass control to Navbar */}
        <Navbar />

        {/* ✅ Dynamically add top padding */}
        <main>
          <RoutesList />
        </main>

        <Footer />
      </div>
    </Router>
  </Provider>  
  );
};

export default App;