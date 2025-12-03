// controllers/productController.js - OPTIMIZED VERSION
import Product from "../models/Product.js";

// Helper for error responses
const errorRes = (res, msg, err) => res.status(500).json({ message: msg, error: err.message });

// ✅ OPTIMIZED: Projection for list views (exclude heavy fields)
const listProjection = {
  id: 1,
  collection: 1,
  title: 1,
  price: 1,
  sellingPrice: 1,
  discount: 1,
  stock: 1,
  colors: 1,
  size: 1,
  colorImages: 1,
  stockDetails: 1,
  isActive: 1,
  createdAt: 1,
  instructionId: 1
};

// Create product
export const createProduct = async (req, res) => {
  try {
    const data = req.body;
    
    // ✅ OPTIMIZED: Only fetch id field for duplicate check
    const exists = await Product.findOne({ id: data.id })
      .select('id')
      .lean()
      .exec();
    
    if (exists) {
      return res.status(400).json({ message: "Product ID already exists" });
    }
    
    if (data.isActive === undefined) data.isActive = true;
    const product = await new Product(data).save();
    res.status(201).json({ message: "Product created", product: product.toObject() });
  } catch (err) {
    errorRes(res, "Failed to create product", err);
  }
};

// ✅ OPTIMIZED: Get all products with lean() and projection
export const getAllProducts = async (req, res) => {
  try {
    const { collection, stock, isActive, limit, skip, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;
    const filter = {};
    
    if (collection) filter.collection = { $regex: new RegExp(`^${collection}$`, 'i') };
    if (stock) filter.stock = stock;
    if (isActive !== undefined) filter.isActive = isActive === 'true';

    // ✅ OPTIMIZED: Use lean(), select only needed fields, and exec()
    const products = await Product.find(filter)
      .select(listProjection)
      .sort({ [sortBy]: sortOrder === 'asc' ? 1 : -1 })
      .limit(limit ? parseInt(limit) : 0)
      .skip(skip ? parseInt(skip) : 0)
      .lean()
      .exec();

    const totalCount = limit || skip 
      ? await Product.countDocuments(filter).exec()
      : products.length;
      
    res.status(200).json({ 
      products, 
      totalCount, 
      currentPage: skip ? Math.floor(parseInt(skip) / parseInt(limit || 10)) + 1 : 1 
    });
  } catch (err) {
    errorRes(res, "Failed to fetch products", err);
  }
};

// ✅ OPTIMIZED: Get single product with lean()
export const getProductById = async (req, res) => {
  try {
    const product = await Product.findOne({ id: req.params.id })
      .lean()
      .exec();
      
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.status(200).json({ product });
  } catch (err) {
    errorRes(res, "Failed to fetch product", err);
  }
};

// Update product
export const updateProduct = async (req, res) => {
  try {
    const data = req.body;
    delete data._id;
    delete data.id;
    
    const product = await Product.findOneAndUpdate(
      { id: req.params.id }, 
      { $set: data }, 
      { new: true, runValidators: true, lean: true }
    ).exec();
    
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.status(200).json({ message: "Product updated", product });
  } catch (err) {
    errorRes(res, "Failed to update product", err);
  }
};

// Soft delete
export const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findOneAndUpdate(
      { id: req.params.id }, 
      { $set: { isActive: false } }, 
      { new: true, lean: true }
    ).exec();
    
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.status(200).json({ message: "Product deleted", product });
  } catch (err) {
    errorRes(res, "Failed to delete product", err);
  }
};

// Permanent delete
export const permanentlyDeleteProduct = async (req, res) => {
  try {
    const product = await Product.findOneAndDelete({ id: req.params.id })
      .lean()
      .exec();
      
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.status(200).json({ message: "Product permanently deleted", product });
  } catch (err) {
    errorRes(res, "Failed to permanently delete", err);
  }
};

// ✅ OPTIMIZED: Get by collection with lean() and projection
export const getProductsByCollection = async (req, res) => {
  try {
    const col = decodeURIComponent(req.params.collection)
      .trim()
      .replace(/-/g, ' ')
      .replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    
    const products = await Product.find({ 
      collection: { $regex: new RegExp(`^${col}$`, 'i') }, 
      isActive: true 
    })
      .select(listProjection)
      .sort({ createdAt: -1 })
      .lean()
      .exec();
    
    res.status(200).json({ 
      success: true, 
      products, 
      count: products.length, 
      collection: col 
    });
  } catch (err) {
    res.status(500).json({ 
      success: false, 
      message: "Failed to fetch", 
      error: err.message 
    });
  }
};

// ✅ OPTIMIZED: Search with lean() and projection
export const searchProducts = async (req, res) => {
  try {
    const { query } = req.query;
    if (!query) return res.status(400).json({ message: "Search query required" });
    
    const regex = new RegExp(query, 'i');
    const products = await Product.find({ 
      isActive: true, 
      $or: [
        { title: regex }, 
        { description: regex }, 
        { collection: regex }, 
        { colors: regex }
      ] 
    })
      .select(listProjection)
      .sort({ createdAt: -1 })
      .limit(100)
      .lean()
      .exec();
    
    res.status(200).json({ products, count: products.length });
  } catch (err) {
    errorRes(res, "Failed to search", err);
  }
};

// ✅ OPTIMIZED: New arrivals with lean() and projection
export const getNewArrivals = async (req, res) => {
  try {
    const { limit = 20 } = req.query;
    const products = await Product.find({ isActive: true })
      .select(listProjection)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .lean()
      .exec();
    
    res.status(200).json({ products, count: products.length });
  } catch (err) {
    errorRes(res, "Failed to fetch new arrivals", err);
  }
};

// ✅ OPTIMIZED: Price range with lean() and projection
export const getProductsByPriceRange = async (req, res) => {
  try {
    const { min, max } = req.query;
    const filter = { isActive: true };
    
    if (min) filter.sellingPrice = { $gte: parseFloat(min) };
    if (max) filter.sellingPrice = { ...filter.sellingPrice, $lte: parseFloat(max) };
    
    const products = await Product.find(filter)
      .select(listProjection)
      .sort({ sellingPrice: 1 })
      .lean()
      .exec();
    
    res.status(200).json({ products, count: products.length });
  } catch (err) {
    errorRes(res, "Failed to fetch", err);
  }
};

// Update stock
export const updateStockQuantity = async (req, res) => {
  try {
    const { id } = req.params;
    const { size, color, quantity } = req.body;
    
    const product = await Product.findOne({ id }).exec();
    if (!product) return res.status(404).json({ message: "Product not found" });
    
    if (!product.stockDetails) product.stockDetails = {};
    if (!product.stockDetails[size]) product.stockDetails[size] = {};
    product.stockDetails[size][color] = { quantity };
    product.markModified('stockDetails');
    
    const saved = await product.save();
    res.status(200).json({ message: "Stock updated", product: saved.toObject() });
  } catch (err) {
    errorRes(res, "Failed to update stock", err);
  }
};

// ✅ OPTIMIZED: Below 499 with lean() and projection
export const getProductsBelow499 = async (req, res) => {
  try {
    const { limit = 50, skip = 0 } = req.query;
    
    const products = await Product.find({ 
      isActive: true, 
      sellingPrice: { $lte: 499 } 
    })
      .select(listProjection)
      .sort({ sellingPrice: 1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip))
      .lean()
      .exec();
    
    const totalCount = skip > 0 || limit < 50 
      ? await Product.countDocuments({ 
          isActive: true, 
          sellingPrice: { $lte: 499 } 
        }).exec()
      : products.length;
    
    res.status(200).json({ 
      success: true, 
      products, 
      count: products.length, 
      totalCount 
    });
  } catch (err) {
    res.status(500).json({ 
      success: false, 
      message: "Failed to fetch", 
      error: err.message 
    });
  }
};

// ✅ OPTIMIZED: Get by IDs with lean() and projection
export const getProductsByIds = async (req, res) => {
  try {
    const { ids } = req.body;
    
    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ 
        success: false, 
        message: "IDs array required" 
      });
    }
    
    const products = await Product.find({ 
      id: { $in: ids }, 
      isActive: true 
    })
      .select(listProjection)
      .lean()
      .exec();
    
    if (products.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: "No products found", 
        requestedIds: ids 
      });
    }
    
    res.status(200).json(products);
  } catch (err) {
    res.status(500).json({ 
      success: false, 
      message: "Failed to fetch", 
      error: err.message 
    });
  }
};