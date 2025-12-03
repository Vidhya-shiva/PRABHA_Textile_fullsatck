// src/components/Auth/OTPVerification.jsx
import React, { useState, useRef, useEffect } from "react";
import { Loader, Phone, Shield } from "lucide-react";

const OTPVerification = ({
  phone,
  onVerify,
  onBack,
  onResend,
  loading,
  error,
  purpose = "login",
}) => {
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [countdown, setCountdown] = useState(60);
  const [canResend, setCanResend] = useState(false);

  const inputRefs = useRef([]);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setCanResend(true);
    }
  }, [countdown]);

  const handleChange = (index, value) => {
    if (!/^\d?$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 5) {
      inputRefs.current[index + 1].focus();
    }

    // Auto-submit when all fields are filled
    if (newOtp.every((digit) => digit !== "") && index === 5) {
      handleSubmit(newOtp.join(""));
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1].focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text");
    const pastedDigits = pastedData.slice(0, 6).split("");

    if (pastedDigits.every((digit) => /^\d$/.test(digit))) {
      const newOtp = [...otp];
      pastedDigits.forEach((digit, index) => {
        if (index < 6) {
          newOtp[index] = digit;
        }
      });
      setOtp(newOtp);

      // Focus the next empty input or last input
      const nextEmptyIndex = newOtp.findIndex((digit) => digit === "");
      const focusIndex = nextEmptyIndex === -1 ? 5 : nextEmptyIndex;
      inputRefs.current[focusIndex].focus();
    }
  };

  const handleSubmit = (submittedOtp = otp.join("")) => {
    if (submittedOtp.length === 6) {
      onVerify(submittedOtp);
    }
  };

  const handleResend = () => {
    onResend();
    setCountdown(60);
    setCanResend(false);
    setOtp(["", "", "", "", "", ""]);
    if (inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <Shield className="mx-auto h-12 w-12 text-indigo-600" />
        <h3 className="mt-2 text-lg font-medium text-gray-900">
          Verify Your Phone
        </h3>
        <p className="mt-1 text-sm text-gray-600">
          We've sent a 6-digit OTP to <strong>+91 {phone}</strong>
        </p>
        <p className="mt-1 text-xs text-gray-500">
          For {purpose === "signup" ? "account verification" : "password reset"}
        </p>
      </div>

      <div className="space-y-4">
        <div className="flex justify-center space-x-2">
          {otp.map((digit, index) => (
            <input
              key={index}
              ref={(el) => (inputRefs.current[index] = el)}
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength="1"
              value={digit}
              onChange={(e) => handleChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              onPaste={handlePaste}
              disabled={loading}
              className="w-12 h-12 text-center text-lg font-semibold border border-gray-300 
                rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 
                disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
            />
          ))}
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-md">
            <p className="text-red-700 text-sm text-center">{error}</p>
          </div>
        )}

        <div className="text-center">
          <button
            type="button"
            onClick={() => handleSubmit()}
            disabled={loading || otp.some((digit) => digit === "")}
            className="w-full py-2 px-4 border border-transparent rounded-md shadow-sm 
              text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none 
              focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-60 disabled:cursor-not-allowed
              transition-colors duration-200"
          >
            {loading ? (
              <Loader className="animate-spin mx-auto" size={20} />
            ) : (
              "Verify OTP"
            )}
          </button>
        </div>

        <div className="text-center space-y-2">
          {!canResend ? (
            <p className="text-sm text-gray-600">
              Resend OTP in {countdown} seconds
            </p>
          ) : (
            <button
              type="button"
              onClick={handleResend}
              disabled={loading}
              className="text-sm text-indigo-600 hover:text-indigo-500 font-medium disabled:opacity-50"
            >
              Resend OTP
            </button>
          )}
        </div>
      </div>

      <div className="pt-4 border-t border-gray-200">
        <button
          type="button"
          onClick={onBack}
          disabled={loading}
          className="w-full flex justify-center items-center py-2 px-4 border border-gray-300 
            rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 
            focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-60
            transition-colors duration-200"
        >
          <Phone className="w-4 h-4 mr-2" />
          Change Phone Number
        </button>
      </div>
    </div>
  );
};

export default OTPVerification;
