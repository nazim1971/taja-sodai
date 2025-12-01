import { catchAsync } from '../../shared/catchAsync';
import { sendResponse } from '../../shared/sendResponse';
import { httpStatus } from '../../interface/httpStatus';
import { OrderService } from './orders.service';

const createOrder = catchAsync(async (req, res) => {
  const orderData = {
    ...req.body,
    user: req.user?._id || null,
    guestEmail: !req.user ? req.body.contact?.email : undefined
  };

  
  const order = await OrderService.createOrder(orderData);
  console.log("Order", order);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.CREATED,
    message: 'Order created successfully',
    data: order
  });
});

const updateStatus = catchAsync(async (req, res) => {
  const { id } = req.params;
  const { status, notes } = req.body;

  const updatedOrder = await OrderService.updateOrderStatus(id, status, notes);
  
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Order status updated successfully',
    data: updatedOrder
  });
});

const getOrderById = catchAsync(async (req, res) => {
  const order = await OrderService.getOrderById(req.params.id);
  
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Order retrieved successfully',
    data: order
  });
});

const getAllOrders = catchAsync(async (req, res) => {
  const result = await OrderService.getAllOrders(req.query);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Orders retrieved successfully',
    data: result.data,
    meta: result.meta
  });
  console.log(result);
});


export const OrderController = {
  createOrder,
  updateStatus,
  getOrderById,
  getAllOrders
};