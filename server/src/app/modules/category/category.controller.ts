import { catchAsync } from "../../shared/catchAsync";
import { Request, Response } from "express";
import { CategoryService } from "./category.service";
import { sendResponse } from "../../shared/sendResponse";
import { httpStatus } from "../../interface/httpStatus";
import { sendImageToCloudinary } from "../../utils/fileUploader";


//Create a categrory
const createCategory = catchAsync(async (req: Request, res: Response) => {
  const payload = req.body;

  if (req.file) {
    const uniqueSuffix = Date.now() + Math.round(Math.random() * 1e3);
    const imageName = `${uniqueSuffix}-${req.user?.email.split("@")[0]}`;
    const path = req.file?.buffer;
    const { secure_url } = await sendImageToCloudinary(imageName, path);
    payload.image = secure_url;
  }

  const result = await CategoryService.createCategory(payload);

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.CREATED,
    message: "Category created successfully",
    data: result,
  });
});

// Get a single category
const getCategoryById = catchAsync(async (req, res) => {
  const result = await CategoryService.getCategoryById(req.params.id);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "Category retrieved successfully",
    data: result,
  });
});

const getAllCategories = catchAsync(async (req, res) => {
  const role = req.user?.role || "guest";
  const result = await CategoryService.getAllCategories(req.query, { role });
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "All categories retrieved successfully",
    data: result.data,
    meta: result.meta,
  });
});

const updateCategory = catchAsync(async (req, res) => {
  const payload = req.body;
  const existing = await CategoryService.getCategoryById(req.params.id);

  if (req.file) {
    const uniqueSuffix = Date.now() + Math.round(Math.random() * 1e3);
    const imageName = `${uniqueSuffix}-${req.user?.email.split("@")[0]}`;
    const path = req.file?.buffer;
    const { secure_url } = await sendImageToCloudinary(imageName, path);
    payload.image = secure_url;
  } else {
    payload.image = existing.image;
  }

  const result = await CategoryService.updateCategory(req.params.id, payload);

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "Category updated successfully",
    data: result,
  });
});

const toggleCategory = catchAsync(async (req, res) => {
  const result = await CategoryService.toggleCategory(req.params.id);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: `Category ${
      result.isActive ? "activated" : "deactivated"
    } successfully`,
    data: result,
  });
});

export const CategoryController = {
  createCategory,
  getCategoryById,
  getAllCategories,
  updateCategory,
  toggleCategory,
};
