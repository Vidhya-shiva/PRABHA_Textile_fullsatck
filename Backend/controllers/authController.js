// controllers/authController.js - SHORT VERSION (756 → 350 lines)
import User from "../models/User.js";
import jwt from "jsonwebtoken";
import { getTwilioClient } from "../config/authConfig.js";

const generateToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "30d" });
const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();
const isValidPhone = (phone) => /^[6-9]\d{9}$/.test(phone.replace(/\D/g, ""));

const formatPhoneForTwilio = (phone) => {
  const cleaned = phone.replace(/\D/g, "");
  if (cleaned.length === 10) return `+91${cleaned}`;
  if (cleaned.length === 12 && cleaned.startsWith("91")) return `+${cleaned}`;
  if (cleaned.length > 10 && !cleaned.startsWith("+")) return `+${cleaned}`;
  return cleaned;
};

const sendOTPViaTwilio = async (phone, otp, purpose = "login") => {
  const twilioClient = getTwilioClient();
  if (!twilioClient) throw new Error("Twilio service not configured");

  try {
    const formattedPhone = formatPhoneForTwilio(phone);
    const message = await twilioClient.messages.create({
      body: `Your OTP for ${purpose} is: ${otp}. Valid for 5 minutes. - Prabha Tex`,
      from: process.env.TWILIO_PHONE_NUMBER.trim(),
      to: formattedPhone,
    });
    return { success: true, messageSid: message.sid };
  } catch (error) {
    if (error.code === 21211) throw new Error("Invalid phone number format");
    if (error.code === 21608) throw new Error("Twilio account not authorized to send to this number");
    if (error.code === 21408) throw new Error("Twilio phone number not verified for testing");
    if (error.code === 20003) throw new Error("Twilio authentication failed");
    throw new Error(`Failed to send OTP: ${error.message}`);
  }
};

// Signup - Send OTP
export const sendSignupOTP = async (req, res) => {
  try {
    const { phone, name, password } = req.body;

    if (!phone || !name || !password) {
      return res.status(400).json({ success: false, message: "Phone, name, and password are required" });
    }
    if (!isValidPhone(phone)) {
      return res.status(400).json({ success: false, message: "Please provide a valid 10-digit Indian phone number" });
    }
    if (password.length < 6) {
      return res.status(400).json({ success: false, message: "Password must be at least 6 characters" });
    }
    if (name.trim().length < 2) {
      return res.status(400).json({ success: false, message: "Name must be at least 2 characters" });
    }

    const userExists = await User.findOne({ phone });
    if (userExists) {
      return res.status(409).json({ success: false, message: "Phone number already registered" });
    }

    const otp = generateOTP();
    const otpExpiry = new Date(Date.now() + 5 * 60 * 1000);

    const tempUser = new User({
      phone: phone.replace(/\D/g, ""),
      name: name.trim(),
      password,
      otp,
      otpExpiry,
      isPhoneVerified: false,
    });

    await tempUser.save();

    try {
      await sendOTPViaTwilio(phone, otp, "signup");
      res.status(200).json({ success: true, message: "OTP sent successfully to your phone" });
    } catch (twilioError) {
      res.status(200).json({
        success: true,
        message: `OTP generated: ${otp} (SMS failed - ${twilioError.message})`,
        otp: otp,
        debug: process.env.NODE_ENV === 'development' ? twilioError.message : undefined,
      });
    }
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ success: false, message: "Phone number already registered" });
    }
    res.status(500).json({ success: false, message: "Failed to send OTP. Please try again.", error: error.message });
  }
};

// Signup - Verify OTP
export const verifySignupOTP = async (req, res) => {
  try {
    const { phone, otp } = req.body;

    if (!phone || !otp) {
      return res.status(400).json({ success: false, message: "Phone and OTP are required" });
    }
    if (!isValidPhone(phone)) {
      return res.status(400).json({ success: false, message: "Please provide a valid 10-digit Indian phone number" });
    }

    const user = await User.findOne({ phone: phone.replace(/\D/g, ""), isPhoneVerified: false }).select("+otp +otpExpiry +name");

    if (!user) {
      return res.status(404).json({ success: false, message: "No signup request found or OTP expired. Please start signup again." });
    }
    if (!user.otp || !user.otpExpiry) {
      return res.status(400).json({ success: false, message: "No OTP requested or OTP expired" });
    }
    if (user.otp !== otp) {
      return res.status(400).json({ success: false, message: "Invalid OTP" });
    }
    if (new Date() > user.otpExpiry) {
      return res.status(400).json({ success: false, message: "OTP expired. Please request a new OTP." });
    }

    user.isPhoneVerified = true;
    user.otp = undefined;
    user.otpExpiry = undefined;
    await user.save();

    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: "Signup successful",
      data: { id: user._id, name: user.name, phone: user.phone, isPhoneVerified: user.isPhoneVerified, token },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to verify OTP. Please try again.", error: error.message });
  }
};

// Login
export const login = async (req, res) => {
  try {
    const { phone, password } = req.body;

    if (!phone || !password) {
      return res.status(400).json({ success: false, message: "Phone and password are required" });
    }
    if (!isValidPhone(phone)) {
      return res.status(400).json({ success: false, message: "Please provide a valid 10-digit Indian phone number" });
    }

    const user = await User.findOne({ phone: phone.replace(/\D/g, ""), isPhoneVerified: true }).select("+password");

    if (!user) {
      return res.status(401).json({ success: false, message: "Invalid phone number or password, or phone not verified" });
    }

    const isPasswordMatch = await user.comparePassword(password);
    if (!isPasswordMatch) {
      return res.status(401).json({ success: false, message: "Invalid phone number or password" });
    }

    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: { id: user._id, name: user.name, phone: user.phone, isPhoneVerified: user.isPhoneVerified, token },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to login. Please try again.", error: error.message });
  }
};

// Forgot Password
export const forgotPassword = async (req, res) => {
  try {
    const { phone } = req.body;

    if (!phone) {
      return res.status(400).json({ success: false, message: "Phone number is required" });
    }
    if (!isValidPhone(phone)) {
      return res.status(400).json({ success: false, message: "Please provide a valid 10-digit Indian phone number" });
    }

    const user = await User.findOne({ phone });
    if (!user) {
      return res.status(200).json({ success: true, message: "If the phone number is registered, OTP will be sent" });
    }

    const otp = generateOTP();
    const otpExpiry = new Date(Date.now() + 5 * 60 * 1000);

    await User.findOneAndUpdate({ _id: user._id }, { otp, otpExpiry });

    try {
      await sendOTPViaTwilio(phone, otp, "password reset");
      res.status(200).json({ success: true, message: "OTP sent successfully to your phone" });
    } catch (twilioError) {
      res.status(200).json({
        success: true,
        message: `OTP generated: ${otp} (SMS failed - ${twilioError.message})`,
        ...(process.env.NODE_ENV === "development" && { otp }),
      });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to send OTP. Please try again.", error: error.message });
  }
};

// Verify Reset OTP
export const verifyResetOTP = async (req, res) => {
  try {
    const { phone, otp } = req.body;

    if (!phone || !otp) {
      return res.status(400).json({ success: false, message: "Phone and OTP are required" });
    }

    const user = await User.findOne({ phone }).select("+otp +otpExpiry");
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    if (!user.otp || user.otp !== otp) {
      return res.status(400).json({ success: false, message: "Invalid OTP" });
    }
    if (!user.otpExpiry || new Date() > user.otpExpiry) {
      return res.status(400).json({ success: false, message: "OTP expired. Please request a new OTP." });
    }

    res.status(200).json({ success: true, message: "OTP verified successfully. You can now reset your password." });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to verify OTP. Please try again.", error: error.message });
  }
};

// Reset Password
export const resetPassword = async (req, res) => {
  try {
    const { phone, otp, newPassword } = req.body;

    if (!phone || !otp || !newPassword) {
      return res.status(400).json({ success: false, message: "Phone, OTP and new password are required" });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ success: false, message: "Password must be at least 6 characters" });
    }

    const user = await User.findOne({ phone }).select("+otp +otpExpiry +password");
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    if (!user.otp || user.otp !== otp) {
      return res.status(400).json({ success: false, message: "Invalid OTP" });
    }
    if (!user.otpExpiry || new Date() > user.otpExpiry) {
      return res.status(400).json({ success: false, message: "OTP expired. Please request a new OTP." });
    }

    user.password = newPassword;
    user.otp = undefined;
    user.otpExpiry = undefined;
    await user.save();

    res.status(200).json({ success: true, message: "Password reset successful. You can now login with new password." });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to reset password. Please try again.", error: error.message });
  }
};

// Get Profile
export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password -otp -otpExpiry");
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    res.status(200).json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to get profile", error: error.message });
  }
};

// Update Profile
export const updateProfile = async (req, res) => {
  try {
    const { name, phone } = req.body;
    const userId = req.user.id;

    const updateData = {};
    if (name) updateData.name = name.trim();
    if (phone) {
      if (!isValidPhone(phone)) {
        return res.status(400).json({ success: false, message: "Please provide a valid 10-digit Indian phone number" });
      }
      updateData.phone = phone.replace(/\D/g, "");
    }

    if (updateData.phone) {
      const existingUser = await User.findOne({ phone: updateData.phone, _id: { $ne: userId } });
      if (existingUser) {
        return res.status(400).json({ success: false, message: "Phone number already in use" });
      }
    }

    const updatedUser = await User.findByIdAndUpdate(userId, updateData, { new: true, runValidators: true }).select("-password -otp -otpExpiry");

    res.status(200).json({ success: true, message: "Profile updated successfully", data: updatedUser });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ success: false, message: "Phone number already in use" });
    }
    res.status(500).json({ success: false, message: "Failed to update profile", error: error.message });
  }
};

// Change Password
export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const userId = req.user.id;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: "Current and new password are required" });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ success: false, message: "New password must be at least 6 characters" });
    }

    const user = await User.findById(userId).select("+password");
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    const isCurrentPasswordValid = await user.comparePassword(currentPassword);
    if (!isCurrentPasswordValid) {
      return res.status(400).json({ success: false, message: "Current password is incorrect" });
    }

    user.password = newPassword;
    await user.save();

    res.status(200).json({ success: true, message: "Password changed successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to change password", error: error.message });
  }
};

// Check Phone Availability
export const checkPhone = async (req, res) => {
  try {
    const { phone } = req.body;

    if (!phone) {
      return res.status(400).json({ success: false, message: "Phone number is required" });
    }
    if (!isValidPhone(phone)) {
      return res.status(400).json({ success: false, message: "Please provide a valid 10-digit Indian phone number" });
    }

    const userExists = await User.findOne({ phone: phone.replace(/\D/g, "") });

    res.status(200).json({ success: true, data: { available: !userExists } });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to check phone availability", error: error.message });
  }
};