// controllers/orderController.js - ULTRA OPTIMIZED VERSION
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import Cart from "../models/Cart.js";
import crypto from "crypto";
import razorpayInstance from "../config/razorpay.js";

const generateOrderId = () => `CKT_${Date.now().toString().slice(-8)}_${Math.floor(10000 + Math.random() * 90000)}`;

// ✅ Update stock (works for both Map & Object)
const updateProductStock = async (items, isRestore = false) => {
  for (const item of items) {
    const product = await Product.findOne({ id: item.id || item.productId });
    if (!product) throw new Error(`Product not found: ${item.title}`);

    const isMap = product.stockDetails instanceof Map;
    const sizeStock = isMap ? product.stockDetails.get(item.selectedSize) : product.stockDetails?.[item.selectedSize];
    if (!sizeStock) throw new Error(`Size ${item.selectedSize} not available`);

    const colorStock = isMap ? sizeStock.get(item.selectedColor) : sizeStock[item.selectedColor];
    if (!colorStock) throw new Error(`Color ${item.selectedColor} not available`);

    const currentQty = parseInt(colorStock.quantity, 10) || 0;
    const newQty = isRestore ? currentQty + item.quantity : currentQty - item.quantity;

    if (!isRestore && newQty < 0) throw new Error(`Insufficient stock for ${product.title}`);

    colorStock.quantity = newQty;
    if (isMap) {
      sizeStock.set(item.selectedColor, colorStock);
      product.stockDetails.set(item.selectedSize, sizeStock);
    } else {
      sizeStock[item.selectedColor] = colorStock;
      product.stockDetails[item.selectedSize] = sizeStock;
      product.markModified('stockDetails');
    }

    product.stock = newQty === 0 ? "Out of Stock" : newQty < 5 ? "Low Stock" : "In Stock";
    await product.save();
  }
};

// ✅ Validate order data
const validateOrder = ({ userId, items, totalAmount, shippingAddress }) => {
  if (!userId) throw new Error("User ID is required");
  if (!items?.length) throw new Error("Order items are required");
  if (!totalAmount || totalAmount <= 0) throw new Error("Valid amount required");
  if (!shippingAddress) throw new Error("Shipping address required");

  const { street, village, district, state, pincode, country } = shippingAddress;
  const missing = [!street && 'street', !village && 'village', !district && 'district', 
    !state && 'state', !pincode && 'pincode', !country && 'country'].filter(Boolean);
  
  if (missing.length) throw new Error(`Missing: ${missing.join(', ')}`);
};

// COD Order
export const placeOrder = async (req, res) => {
  try {
    const { userId, items, totalAmount, paymentMethod, shippingAddress } = req.body;
    validateOrder(req.body);
    await updateProductStock(items);

    const order = await new Order({
      orderId: generateOrderId(),
      userId,
      userEmail: req.body.userEmail || "N/A",
      userName: req.body.userName || "Customer",
      items,
      totalAmount,
      paymentMethod: paymentMethod || "cod",
      shippingAddress,
      status: "Order Placed",
      statusHistory: [{ status: "Order Placed", timestamp: new Date(), note: "Order placed" }],
    }).save();

    await Cart.findOneAndUpdate({ userId }, { items: [], totalPrice: 0 }).catch(() => {});
    res.status(201).json({ success: true, message: "Order placed", orderId: order.orderId, order });
  } catch (error) {
    console.error("❌ COD Error:", error.message);
    res.status(500).json({ message: "Failed to place order", error: error.message });
  }
};

// Get user orders
export const getUserOrders = async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.params.userId }).sort({ createdAt: -1 });
    res.json({ success: true, count: orders.length, orders });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch orders", error: error.message });
  }
};

// Get order by ID
export const getOrderById = async (req, res) => {
  try {
    const order = await Order.findOne({ orderId: req.params.orderId });
    if (!order) return res.status(404).json({ message: "Order not found" });
    res.json({ success: true, order });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch order", error: error.message });
  }
};

// Cancel order
export const cancelOrder = async (req, res) => {
  try {
    const order = await Order.findOne({ orderId: req.params.orderId });
    if (!order) return res.status(404).json({ message: "Order not found" });
    if (order.status === "Cancelled") return res.status(400).json({ message: "Already cancelled" });
    if (["Shipped", "Delivered"].includes(order.status)) {
      return res.status(400).json({ message: "Cannot cancel shipped/delivered order" });
    }

    await updateProductStock(order.items, true); // Restore stock
    order.status = "Cancelled";
    order.statusHistory.push({ status: "Cancelled", timestamp: new Date(), note: "Cancelled by user" });
    await order.save();

    res.json({ success: true, message: "Order cancelled", order });
  } catch (error) {
    console.error("❌ Cancel Error:", error.message);
    res.status(500).json({ message: "Failed to cancel", error: error.message });
  }
};

// Update status
export const updateOrderStatus = async (req, res) => {
  try {
    const { status, note } = req.body;
    const validStatuses = ["Order Placed", "Processing", "Confirmed", "Packed", "Shipped", "Out for Delivery", "Delivered", "Cancelled"];
    
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid status", validStatuses });
    }

    const order = await Order.findOne({ orderId: req.params.orderId });
    if (!order) return res.status(404).json({ message: "Order not found" });

    order.status = status;
    order.statusHistory.push({ status, timestamp: new Date(), note: note || `Updated to ${status}` });
    await order.save();

    res.json({ success: true, message: "Status updated", order });
  } catch (error) {
    res.status(500).json({ message: "Failed to update", error: error.message });
  }
};

// Create Razorpay order
export const createRazorpayOrder = async (req, res) => {
  try {
    const { amount } = req.body;
    if (!amount || amount <= 0) return res.status(400).json({ message: "Valid amount required" });

    const order = await razorpayInstance.orders.create({
      amount: Math.round(amount * 100),
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
      payment_capture: 1,
    });

    res.json({ success: true, order, key_id: process.env.RAZORPAY_KEY_ID });
  } catch (error) {
    res.status(500).json({ message: "Razorpay failed", error: error.message });
  }
};

// Verify payment
export const verifyRazorpayPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ message: "Missing parameters" });
    }

    const generated = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`).digest("hex");

    res.json(generated === razorpay_signature ? 
      { success: true, message: "Verified", paymentId: razorpay_payment_id } : 
      { success: false, message: "Verification failed" });
  } catch (error) {
    res.status(500).json({ message: "Verification failed", error: error.message });
  }
};

// Online payment order
export const placeOrderWithPayment = async (req, res) => {
  try {
    const { userId, items, totalAmount, paymentMethod, shippingAddress, paymentDetails } = req.body;
    validateOrder(req.body);

    if (paymentMethod === "online" && !paymentDetails?.razorpay_payment_id) {
      return res.status(400).json({ message: "Payment details required" });
    }

    await updateProductStock(items);

    const orderData = {
      orderId: generateOrderId(),
      userId,
      userEmail: req.body.userEmail || "N/A",
      userName: req.body.userName || "Customer",
      items,
      totalAmount,
      paymentMethod: paymentMethod || "online",
      shippingAddress,
      status: "Order Placed",
      statusHistory: [{
        status: "Order Placed",
        timestamp: new Date(),
        note: paymentMethod === "online" ? `Paid: ${paymentDetails?.razorpay_payment_id}` : "Order placed"
      }]
    };

    if (paymentMethod === "online" && paymentDetails) {
      orderData.paymentDetails = {
        razorpay_payment_id: paymentDetails.razorpay_payment_id,
        razorpay_order_id: paymentDetails.razorpay_order_id,
        payment_status: "completed",
        paid_at: new Date()
      };
    }

    const order = await new Order(orderData).save();
    await Cart.findOneAndUpdate({ userId }, { items: [], totalPrice: 0 }).catch(() => {});

    res.status(201).json({ success: true, message: "Order placed", orderId: order.orderId, order });
  } catch (error) {
    console.error("❌ Payment Order Error:", error.message);
    res.status(500).json({ message: "Failed to place order", error: error.message });
  }
};

// ✅ OPTIMIZED: Get all orders (Admin) - ULTRA FAST VERSION
export const getAllOrders = async (req, res) => {
  try {
    console.log("⏱️ [getAllOrders] Starting fetch...");
    const startTime = Date.now();

    // ✅ Add timeout to prevent hanging
    const fetchPromise = Order.find({})
      .select('orderId userId userEmail userName status totalAmount createdAt shippingAddress.village shippingAddress.district shippingAddress.state items.title items.quantity items.price statusHistory')
      .sort({ createdAt: -1 }) // Uses index
      .limit(50) // Reduced from 100 to 50 for faster response
      .lean() // Convert to plain JS (MUCH FASTER!)
      .maxTimeMS(5000) // ✅ 5 second timeout
      .exec();

    // ✅ Race between query and timeout
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Query timeout after 5 seconds')), 5000)
    );

    const orders = await Promise.race([fetchPromise, timeoutPromise]);

    const endTime = Date.now();
    const duration = endTime - startTime;

    console.log(`✅ [getAllOrders] Fetched ${orders.length} orders in ${duration}ms`);

    // ✅ Send minimal data first, then details
    res.json({ 
      success: true, 
      count: orders.length, 
      orders: orders || [], // ✅ Always return array
      performance: {
        duration: `${duration}ms`,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error("❌ [getAllOrders] Error:", error.message, error.stack);
    
    // ✅ Return empty array on error instead of crashing
    res.status(200).json({ 
      success: false,
      message: "Failed to fetch orders - returning empty result", 
      error: error.message,
      orders: [], // ✅ Return empty array to prevent frontend crash
      count: 0
    });
  }
};