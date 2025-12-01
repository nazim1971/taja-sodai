import { catchAsync } from '../../shared/catchAsync';
import { Request, Response } from 'express';
import { sendResponse } from '../../shared/sendResponse';
import { httpStatus } from '../../interface/httpStatus';
import { sendImageToCloudinary } from '../../utils/fileUploader';
import { ProductService } from './products.service';

//Create a product
const createProduct = catchAsync(async (req: Request, res: Response) => {
  const payload = req.body;
  payload.images = [];

  if (req.files && Array.isArray(req.files)) {
    const imageUrls = await Promise.all(
      req.files.map(async (file) => {
        const uniqueSuffix = Date.now() + Math.round(Math.random() * 1e3);
        const imageName = `${uniqueSuffix}-${req.user?.email.split('@')[0]}`;
        const path = file?.buffer;
        const { secure_url } = await sendImageToCloudinary(imageName, path);
        return secure_url;
      })
    );
    payload.images = imageUrls;
  }

  const result = await ProductService.createProduct(payload);

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.CREATED,
    message: 'Product created successfully',
    data: result,
  });
});

const getProductById = catchAsync(async (req, res) => {
  const result = await ProductService.getProductById(req.params.id);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Product retrieved successfully',
    data: result,
  });
});

// Get all products
const getAllProducts = catchAsync(async (req, res) => {
  const role = req.user?.role || 'guest';
  const result = await ProductService.getAllProducts(req.query, { role });
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Products retrieved successfully',
    data: result.data,
    meta: result.meta,
  });
});


// Update Product
const updateProduct = catchAsync(async (req, res) => {
    const { id } = req.params;
  const payload = req.body;
  const existing = await ProductService.getProductById(id);

  if (req.files && Array.isArray(req.files)) {
    const imageUrls = await Promise.all(
      req.files.map(async (file) => {
        const uniqueSuffix = Date.now() + Math.round(Math.random() * 1e3);
        const imageName = `${uniqueSuffix}-${req.user?.email.split('@')[0]}`;
        const path = file?.buffer;
        const { secure_url } = await sendImageToCloudinary(imageName, path);
        return secure_url;
      })
    );
    payload.images = imageUrls;
  } else {
    payload.images = existing.images;
  }

  const result = await ProductService.updateProduct(id, payload);

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Product updated successfully',
    data: result,
  });
});

//Toggle status
const toggleProductStatus = catchAsync(async (req, res ) => {
  const { id } = req.params;
  const result = await ProductService.toggleProductStatus(id);

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: `Product ${result.isActive ? 'activated' : 'deactivated'} successfully`,
    data: result
  });
});


export const ProductController = {
  createProduct,
  getProductById,
  getAllProducts,
  updateProduct,
  toggleProductStatus
};