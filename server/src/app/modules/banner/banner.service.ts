import { Banner } from "./banner.model";
import { IBanner, isProductPopulated } from "./banner.interface";
import QueryBuilder from "../../builder/queryBuilder";
import { ensureExists } from "../../utils/isExist";
import Product from "../products/products.model";
import { ensureNotExists } from "../../utils/ensureNotExists";
import { StatusFullError } from "../../error/StatusFullError";
import { httpStatus } from "../../interface/httpStatus";

// Create banner
const createBanner = async (payload: IBanner) => {
  // 1. Check for existing banner-product association
  const existingBanner = await Banner.findOne({ product: payload.product });
  ensureNotExists(existingBanner, "A banner already exists for this product");

  const product = await Product.findOne({
    _id: payload.product,
    isActive: true,
  });

  ensureExists(product, "Product not found or inactive");
  const banner = Banner.create(payload);
  return banner;
};

// Get single banner
const getBannerById = async (id: string) => {
  const banner = await Banner.findOne({ _id: id, isActive: true }).populate(
    "product"
  );
  ensureExists(banner, "Banner not found!");
  return banner;
};

// Get all banners
const getAllBanners = async (
  query: Record<string, unknown>,
  user?: { role?: string }
) => {
  const bannerQuery = Banner.find().populate("product");

  const queryBuilder = new QueryBuilder<IBanner>(bannerQuery, query, user?.role)
    .search(["title"])
    .filter()
    .sort()
    .paginate()
    .fields();

  const banners = await queryBuilder.modelQuery;
  const meta = await queryBuilder.countTotal();

  return { meta, data: banners };
};

// Update banner
const updateBanner = async (id: string, payload: Partial<IBanner>) => {
  const existingBanner = await Banner.findOne({ _id: id, isActive: true });
  ensureExists(existingBanner, "Banner not found");

  if (payload.product) {
    // Check for other banners using this product
    const existingBanner = await Banner.findOne({
      product: payload.product,
      _id: { $ne: id },
    });
    ensureNotExists(existingBanner, "Another banner already uses this product");
  }

  return Banner.findOneAndUpdate({ _id: id, isActive: true }, payload, {
    new: true,
  });
};

// Toggle status
const toggleBanner = async (id: string) => {
  const banner = await Banner.findById(id).populate('product');
  ensureExists(banner, "Banner not found!");

  // Type-safe product check
  if (
    !banner.isActive && 
    isProductPopulated(banner.product) && 
    !banner.product.isActive
  ) {
    throw new StatusFullError(
      false,
      'BAD_REQUEST',
      httpStatus.BAD_REQUEST,
      `Cannot activate: Product "${banner.product.name}" is deactivated`
    );
  }

  return banner.toggleStatus();
};

export const BannerService = {
  createBanner,
  getBannerById,
  getAllBanners,
  updateBanner,
  toggleBanner,
};
