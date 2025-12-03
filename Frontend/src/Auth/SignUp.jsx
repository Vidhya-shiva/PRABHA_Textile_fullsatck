import React, { useState, useEffect } from "react";
import { Loader, Lock, Phone, User } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import Input from "./Input";
import PasswordStrengthMeter from "./PasswordStrengthMeter";
import OTPVerification from "./OTPVerification";
import { 
  sendSignupOTP, 
  verifySignupOTP, 
  clearError, 
  resetOtpState 
} from "../redux/slices/authSlice";

const SignUp = () => {
  const [step, setStep] = useState(1); // 1: Enter details, 2: Verify OTP
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    password: "",
    confirmPassword: "",
    otp: "",
  });
  
  const [clientError, setClientError] = useState("");
  
  const dispatch = useDispatch();
  const navigate = useNavigate();
  
  const { loading, error, otpSent, user } = useSelector((state) => state.auth);

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      navigate("/");
    }
  }, [user, navigate]);

  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  useEffect(() => {
    if (otpSent && step === 1) {
      setStep(2);
    }
  }, [otpSent, step]);

  const isValidPhone = (phone) => /^[0-9]{10}$/.test(phone);

  const validateStep1 = () => {
    setClientError("");
    const { name, phone, password, confirmPassword } = formData;

    if (!name || !name.trim()) {
      setClientError("Please enter your full name.");
      return false;
    }
    if (name.trim().length < 2) {
      setClientError("Name should be at least 2 characters long.");
      return false;
    }
    if (!phone || !phone.trim()) {
      setClientError("Please enter your phone number.");
      return false;
    }
    if (!isValidPhone(phone)) {
      setClientError("Please enter a valid 10-digit phone number.");
      return false;
    }
    if (!password || password.length < 6) {
      setClientError("Password must be at least 6 characters.");
      return false;
    }
    if (password !== confirmPassword) {
      setClientError("Passwords do not match.");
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

  // Step 1: Send Signup OTP
  const handleSendSignupOTP = async (e) => {
    e.preventDefault();
    if (!validateStep1()) return;

    try {
      await dispatch(sendSignupOTP({
        phone: formData.phone,
        name: formData.name.trim(),
        password: formData.password
      })).unwrap();
    } catch (error) {
      console.error("Failed to send signup OTP:", error);
    }
  };

  // Step 2: Verify Signup OTP
  const handleVerifySignupOTP = async (otp) => {
    try {
      const result = await dispatch(
        verifySignupOTP({
          phone: formData.phone,
          otp: otp,
        })
      ).unwrap();

      if (result.success) {
        // Signup successful - user will be automatically logged in
        console.log("Signup successful:", result.data);
        // Navigation handled by useEffect that watches user state
      }
    } catch (error) {
      console.error("Failed to verify signup OTP:", error);
    }
  };

  const handleBack = () => {
    if (step === 2) {
      setStep(1);
      dispatch(resetOtpState());
    }
  };

  const resendOTP = async () => {
    try {
      await dispatch(sendSignupOTP({
        phone: formData.phone,
        name: formData.name.trim(),
        password: formData.password
      })).unwrap();
    } catch (error) {
      console.error("Failed to resend OTP:", error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center sm:px-6 lg:px-8 py-12">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
          {step === 1 ? "Create a new account" : "Verify Your Phone"}
        </h2>
        <p className="mt-2 text-center text-sm text-gray-600">
          Or{" "}
          <Link
            to="/login"
            className="font-medium text-indigo-600 hover:text-indigo-500 transition-colors"
          >
            Login to your existing account
          </Link>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          {/* Progress Steps */}
          {step === 2 && (
            <div className="mb-6">
              <div className="flex items-center justify-center space-x-8">
                {[1, 2].map((stepNumber) => (
                  <React.Fragment key={stepNumber}>
                    <div
                      className={`flex items-center justify-center w-8 h-8 rounded-full transition-colors ${
                        step >= stepNumber
                          ? "bg-indigo-600 text-white shadow-sm"
                          : "bg-gray-300 text-gray-600"
                      }`}
                    >
                      {stepNumber}
                    </div>
                    {stepNumber < 2 && (
                      <div
                        className={`flex-1 h-1 mx-2 transition-colors ${
                          step > stepNumber ? "bg-indigo-600" : "bg-gray-300"
                        }`}
                      />
                    )}
                  </React.Fragment>
                ))}
              </div>
              <div className="flex justify-center space-x-12 text-xs text-gray-500 mt-2">
                <span>Details</span>
                <span>OTP</span>
              </div>
            </div>
          )}

          {/* Step 1: Enter Details */}
          {step === 1 && (
            <form className="space-y-6" onSubmit={handleSendSignupOTP}>
              {/* Full Name */}
              <div>
                <label
                  htmlFor="name"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Full Name
                </label>
                <Input
                  id="name"
                  name="name"
                  type="text"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={handleChange}
                  icon={User}
                  required
                  autoComplete="name"
                  disabled={loading}
                />
              </div>

              {/* Phone Number */}
              <div>
                <label
                  htmlFor="phone"
                  className="block text-sm font-medium text-gray-700 mb-2"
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
                  maxLength="10"
                />
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Password
                </label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  placeholder="Create a password (min. 6 characters)"
                  value={formData.password}
                  onChange={handleChange}
                  icon={Lock}
                  required
                  autoComplete="new-password"
                  disabled={loading}
                  minLength="6"
                />
                <div className="mt-2">
                  <PasswordStrengthMeter password={formData.password} />
                </div>
              </div>

              {/* Confirm Password */}
              <div>
                <label
                  htmlFor="confirmPassword"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Confirm Password
                </label>
                <Input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  placeholder="Confirm your password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  icon={Lock}
                  required
                  autoComplete="new-password"
                  disabled={loading}
                />
              </div>

              {/* Error Messages */}
              {(clientError || error) && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-md">
                  <p className="text-red-700 text-sm">
                    {clientError || error}
                  </p>
                </div>
              )}

              {/* Sign Up Button */}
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
                    <Loader className="animate-spin mr-2" size={18} />
                    Sending OTP...
                  </>
                ) : (
                  "Send OTP"
                )}
              </button>
            </form>
          )}

          {/* Step 2: OTP Verification */}
          {step === 2 && (
            <OTPVerification
              phone={formData.phone}
              onVerify={handleVerifySignupOTP}
              onBack={handleBack}
              onResend={resendOTP}
              loading={loading}
              error={error}
              purpose="signup"
            />
          )}

          {/* Login Link */}
          <div className="mt-6 text-center">
            <Link
              to="/login"
              className="w-full flex justify-center py-2 px-4 border border-indigo-600 text-indigo-600 
                hover:bg-indigo-50 rounded-md shadow-sm text-sm font-medium transition-colors duration-200"
            >
              Already have an account? Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignUp;