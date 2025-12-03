import React, { useState, useEffect } from "react";
import { Phone, Lock, Loader } from "lucide-react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import Input from "./Input";
import { 
  login, 
  clearError 
} from "../redux/slices/authSlice";

const Login = () => {
  const [formData, setFormData] = useState({
    phone: "",
    password: "",
  });
  
  const [clientError, setClientError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  
  const { loading, error, user } = useSelector((state) => state.auth);

  // Check for success message from signup
  useEffect(() => {
    if (location.state?.message) {
      setSuccessMessage(location.state.message);
    }
  }, [location.state]);

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      navigate("/");
    }
  }, [user, navigate]);

  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  const isValidPhone = (phone) => /^[0-9]{10}$/.test(phone);

  const validate = () => {
    setClientError("");
    const { phone, password } = formData;
    
    if (!phone || !isValidPhone(phone)) {
      setClientError("Please enter a valid phone number (10 digits).");
      return false;
    }
    if (!password || password.length < 6) {
      setClientError("Password must be at least 6 characters.");
      return false;
    }
    return true;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setClientError("");
    dispatch(clearError());
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      const result = await dispatch(login({
        phone: formData.phone,
        password: formData.password
      })).unwrap();

      if (result.success) {
        // Login successful - navigation handled by useEffect
        console.log("Login successful:", result.data);
      }
    } catch (error) {
      console.error("Failed to login:", error);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center sm:px-6 lg:px-8 bg-gray-50">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <h2 className="text-center text-3xl font-extrabold text-gray-900">
          Login to your account
        </h2>
        <p className="mt-2 text-center text-sm text-gray-600">
          Or{" "}
          <Link
            to="/signup"
            className="font-medium text-indigo-600 hover:text-indigo-500"
          >
            create a new account
          </Link>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          {/* Success Message */}
          {successMessage && (
            <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-md">
              <p className="text-green-700 text-sm text-center">
                {successMessage}
              </p>
            </div>
          )}

          <form className="space-y-6" onSubmit={handleLogin}>
            {/* Phone Number */}
            <div>
              <label
                htmlFor="phone"
                className="block text-sm font-medium text-gray-700"
              >
                Phone Number
              </label>
              <Input
                id="phone"
                name="phone"
                type="tel"
                placeholder="Enter your 10-digit phone number"
                value={formData.phone}
                onChange={handleChange}
                icon={Phone}
                required
                autoComplete="tel"
                disabled={loading}
              />
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-gray-700"
              >
                Password
              </label>
              <Input
                id="password"
                name="password"
                type="password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
                icon={Lock}
                required
                autoComplete="current-password"
                disabled={loading}
              />
            </div>

            {/* Forgot Password Link */}
            <div className="flex items-center justify-between">
              <Link
                to="/forgot-password"
                className="text-sm text-indigo-600 hover:text-indigo-500 font-medium"
              >
                Forgot Password?
              </Link>
            </div>

            {/* Error Messages */}
            {(clientError || error) && (
              <div className="pt-1">
                {clientError && (
                  <p className="text-red-500 text-sm font-medium">{clientError}</p>
                )}
                {error && (
                  <p className="text-red-500 text-sm font-medium">{error}</p>
                )}
              </div>
            )}

            {/* Login Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-md shadow-sm 
                text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none 
                focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-60 disabled:cursor-not-allowed
                transition-colors duration-200"
            >
              {loading ? (
                <>
                  <Loader className="w-4 h-4 animate-spin mr-2" />
                  Logging in...
                </>
              ) : (
                "Login"
              )}
            </button>

            {/* Sign Up Link */}
            <div>
              <Link
                to="/signup"
                className="w-full flex justify-center py-2 px-4 border border-indigo-600 text-indigo-600 
                  hover:bg-indigo-50 rounded-md shadow-sm text-sm font-medium mt-3 transition-colors duration-200"
              >
                Don't have an account? Sign up
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;