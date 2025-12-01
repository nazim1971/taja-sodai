import { catchAsync } from "../../shared/catchAsync";
import { Request, Response } from "express";
import { BannerService } from "./banner.service";
import { sendResponse } from "../../shared/sendResponse";
import { httpStatus } from "../../interface/httpStatus";
import { sendImageToCloudinary } from "../../utils/fileUploader";

// Create banner
const createBanner = catchAsync(async (req: Request, res: Response) => {
  const payload = req.body;

  if (req.file) {
    const uniqueSuffix = Date.now() + Math.round(Math.random() * 1e3);
    const imageName = `${uniqueSuffix}-${req.user?.email.split("@")[0]}`;
    const path = req.file?.buffer;
    const { secure_url } = await sendImageToCloudinary(imageName, path);
    payload.image = secure_url;
  }

  const result = await BannerService.createBanner(payload);

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.CREATED,
    message: "Banner created successfully",
    data: result,
  });
});

// Get single banner
const getBannerById = catchAsync(async (req, res) => {
  const result = await BannerService.getBannerById(req.params.id);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "Banner retrieved successfully",
    data: result,
  });
});

// Get all banners
const getAllBanners = catchAsync(async (req, res) => {
    const role = req.user?.role || "guest";
  const result = await BannerService.getAllBanners(req.query, {role});
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "Banners retrieved successfully",
    data: result.data,
    meta: result.meta,
  });
});

// Update banner
const updateBanner = catchAsync(async (req, res) => {
  const payload = req.body;
  const existing = await BannerService.getBannerById(req.params.id);

  if (req.file) {
    const uniqueSuffix = Date.now() + Math.round(Math.random() * 1e3);
    const imageName = `${uniqueSuffix}-${req.user?.email.split("@")[0]}`;
    const path = req.file?.buffer;
    const { secure_url } = await sendImageToCloudinary(imageName, path);
    payload.image = secure_url;
  } else {
    payload.image = existing.image;
  }

  const result = await BannerService.updateBanner(req.params.id, payload);

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "Banner updated successfully",
    data: result,
  });
});

// Toggle status
const toggleBanner = catchAsync(async (req, res) => {
  const result = await BannerService.toggleBanner(req.params.id);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: `Banner ${result.isActive ? "activated" : "deactivated"} successfully`,
    data: result,
  });
});

export const BannerController = {
  createBanner,
  getBannerById,
  getAllBanners,
  updateBanner,
  toggleBanner
};