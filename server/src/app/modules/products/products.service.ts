import { ensureExists } from "../../utils/isExist";
import QueryBuilder from "../../builder/queryBuilder";
import { isCategoryPopulated, TProduct } from "./products.interface";
import Product from "./products.model";
import { Category } from "../category/category.model";
import mongoose from "mongoose";
import { Banner } from "../banner/banner.model";
import { StatusFullError } from "../../error/StatusFullError";
import { httpStatus } from "../../interface/httpStatus";

//create a product
const createProduct = async (payload: TProduct) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    // 1. Verify category exists
    const category = await Category.findOne({
      _id: payload.category,
      isActive: true,
    }).session(session);
    ensureExists(category, "Category not found!");

    // 2. Create product with defaults
    const productData = {
      ...payload,
      brand: payload.brand || "Taja Sodai",
      isActive: payload.isActive ?? true,
    };

    // 3. Create product and update category in single transaction
    const product = await Product.create([productData], { session });
    await Category.findByIdAndUpdate(
      payload.category,
      { $inc: { productCount: 1 } },
      { session }
    );

    await session.commitTransaction();
    return product[0];
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};

//Get single product
const getProductById = async (id: string) => {
  const product = await Product.findOne({ _id: id, isActive: true }).populate(
    "category"
  );
  ensureExists(product, "Product not found!");
  return product;
};

//Get all products
const getAllProducts = async (
  query: Record<string, unknown>,
  user?: { role?: string }
) => {
  const productQuery = Product.find().populate("category");

  const queryBuilder = new QueryBuilder<TProduct>(
    productQuery,
    query,
    user?.role
  )
    .search(["name", "description", "tags", "brand"])
    .filter()
    .sort()
    .paginate()
    .fields();

  const products = await queryBuilder.modelQuery;
  const meta = await queryBuilder.countTotal();

  return {
    meta,
    data: products,
  };
};

//Update a product
const updateProduct = async (id: string, payload: Partial<TProduct>) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    // 1. Get existing product
    const existingProduct = await Product.findById(id).session(session);
    ensureExists(existingProduct, "Product not found");

    // 3. Handle category change
    if (
      payload.category &&
      !existingProduct.category.equals(payload.category)
    ) {
      // Validate new category
      const newCategory = await Category.findOne({
        _id: payload.category,
        isActive: true,
      }).session(session);
      ensureExists(newCategory, "New category not found or inactive");

      // Update counts - CORRECTED SYNTAX
      await Category.updateOne(
        { _id: existingProduct.category },
        { $inc: { productCount: -1 } },
        { session }
      );

      await Category.updateOne(
        { _id: payload.category },
        { $inc: { productCount: 1 } },
        { session }
      );
    }

    // 4. Apply product updates
    const updatedProduct = await Product.findByIdAndUpdate(id, payload, {
      new: true,
      session,
    }).populate("category");

    await session.commitTransaction();
    return updatedProduct;
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};

//Toggle status
const toggleProductStatus = async (id: string) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    // 1. Get product with current status
    const product = await Product.findById(id)
      .populate("category")
      .session(session);
    ensureExists(product, "Product not found");

    // 2. Type-safe category check
    if (
      !product.isActive &&
      isCategoryPopulated(product.category) &&
      !product.category.isActive
    ) {
      throw new StatusFullError(
        false,
        "BAD_REQUEST",
        httpStatus.BAD_REQUEST,
        `Cannot activate: Category "${product.category.name}" is deactivated`
      );
    }

    // 3. Toggle status and get new value
    const newStatus = !product.isActive;
    const countChange = newStatus ? 1 : -1;

    // 4. Update product status
    const updatedProduct = await Product.findByIdAndUpdate(
      id,
      { isActive: newStatus },
      { new: true, session }
    );

    // 5. Update category count if status changed
    await Category.findByIdAndUpdate(
      product.category,
      { $inc: { productCount: countChange } },
      { session }
    );

    // 6. Deactivate associated banners if product is being deactivated
    if (!newStatus) {
      await Banner.findOneAndUpdate(
        { product: id, isActive: true },
        { $set: { isActive: false } },
        { session }
      );
    }

    await session.commitTransaction();
    return updatedProduct;
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};

export const ProductService = {
  createProduct,
  getProductById,
  getAllProducts,
  updateProduct,
  toggleProductStatus,
};
