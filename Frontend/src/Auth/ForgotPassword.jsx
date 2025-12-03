// src/components/Auth/ForgotPassword.jsx
import React, { useState, useEffect } from "react";
import { Phone, Lock, Mail, Loader } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import Input from "./Input";
import OTPVerification from "./OTPVerification";
import { 
  forgotPassword, 
  verifyResetOTP, 
  resetPassword, 
  clearError, 
  resetOtpState 
} from "../redux/slices/authSlice.js";

const ForgotPassword = () => {
  const [step, setStep] = useState(1); // 1: Request OTP, 2: Verify OTP & Reset Password
  const [formData, setFormData] = useState({
    phone: "",
    otp: "",
    newPassword: "",
    confirmPassword: "",
  });
  
  const [clientError, setClientError] = useState("");
  
  const dispatch = useDispatch();
  const navigate = useNavigate();
  
  const { loading, error, otpSent, successMessage } = useSelector((state) => state.auth);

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
    const { phone } = formData;
    
    if (!phone || !isValidPhone(phone)) {
      setClientError("Please enter a valid 10-digit phone number.");
      return false;
    }
    return true;
  };

  const validateStep2 = () => {
    setClientError("");
    const { otp, newPassword, confirmPassword } = formData;
    
    if (!otp || otp.length !== 6) {
      setClientError("Please enter a valid 6-digit OTP.");
      return false;
    }
    if (!newPassword || newPassword.length < 6) {
      setClientError("Password must be at least 6 characters.");
      return false;
    }
    if (newPassword !== confirmPassword) {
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

  // Step 1: Request OTP
  const handleRequestOTP = async (e) => {
    e.preventDefault();
    if (!validateStep1()) return;

    try {
      await dispatch(forgotPassword(formData.phone)).unwrap();
    } catch (error) {
      console.error("Failed to send reset OTP:", error);
    }
  };

  // Step 2: Verify OTP and Reset Password
  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!validateStep2()) return;

    try {
      const result = await dispatch(
        resetPassword({
          phone: formData.phone,
          otp: formData.otp,
          newPassword: formData.newPassword,
        })
      ).unwrap();

      if (result.success) {
        // Password reset successful - redirect to login
        setTimeout(() => {
          navigate("/login", { 
            state: { message: "Password reset successful! Please login with your new password." }
          });
        }, 2000);
      }
    } catch (error) {
      console.error("Failed to reset password:", error);
    }
  };

  const handleBack = () => {
    if (step === 2) {
      setStep(1);
      dispatch(resetOtpState());
      setFormData(prev => ({
        ...prev,
        otp: "",
        newPassword: "",
        confirmPassword: ""
      }));
    }
  };

  const resendOTP = async () => {
    try {
      await dispatch(forgotPassword(formData.phone)).unwrap();
    } catch (error) {
      console.error("Failed to resend OTP:", error);
    }
  };

  const handleOTPVerify = (otp) => {
    setFormData(prev => ({ ...prev, otp }));
  };

  return (
    <div className="min-h-screen flex flex-col justify-center sm:px-6 lg:px-8 bg-gray-50">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <h2 className="text-center text-3xl font-extrabold text-gray-900">
          Reset Your Password
        </h2>
        <p className="mt-2 text-center text-sm text-gray-600">
          Or{" "}
          <Link
            to="/login"
            className="font-medium text-indigo-600 hover:text-indigo-500"
          >
            back to login
          </Link>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          {/* Success Message */}
          {successMessage && step !== 2 && (
            <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-md">
              <p className="text-green-700 text-sm text-center">
                {successMessage}
              </p>
            </div>
          )}

          {/* Step 1: Request OTP */}
          {step === 1 && (
            <form className="space-y-6" onSubmit={handleRequestOTP}>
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
                  placeholder="Enter your registered phone number"
                  value={formData.phone}
                  onChange={handleChange}
                  icon={Phone}
                  required
                  autoComplete="tel"
                  disabled={loading}
                  maxLength="10"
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

          {/* Step 2: Verify OTP and Reset Password */}
          {step === 2 && (
            <div className="space-y-6">
              <OTPVerification
                phone={formData.phone}
                onVerify={handleOTPVerify}
                onBack={handleBack}
                onResend={resendOTP}
                loading={loading}
                error={error}
              />

              <form className="space-y-4" onSubmit={handleResetPassword}>
                <div>
                  <label
                    htmlFor="newPassword"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    New Password
                  </label>
                  <Input
                    id="newPassword"
                    name="newPassword"
                    type="password"
                    placeholder="Enter new password (min. 6 characters)"
                    value={formData.newPassword}
                    onChange={handleChange}
                    icon={Lock}
                    required
                    autoComplete="new-password"
                    disabled={loading}
                    minLength="6"
                  />
                </div>

                <div>
                  <label
                    htmlFor="confirmPassword"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Confirm New Password
                  </label>
                  <Input
                    id="confirmPassword"
                    name="confirmPassword"
                    type="password"
                    placeholder="Confirm your new password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    icon={Lock}
                    required
                    autoComplete="new-password"
                    disabled={loading}
                  />
                </div>

                {clientError && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-md">
                    <p className="text-red-700 text-sm">
                      {clientError}
                    </p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-md shadow-sm 
                    text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none 
                    focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-60 disabled:cursor-not-allowed
                    transition-colors duration-200"
                >
                  {loading ? (
                    <>
                      <Loader className="animate-spin mr-2" size={18} />
                      Resetting Password...
                    </>
                  ) : (
                    "Reset Password"
                  )}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;