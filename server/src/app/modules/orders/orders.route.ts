import express from 'express';
import auth from '../../../middlewares/auth';
import validateRequest from '../../../middlewares/validateRequest';
import { OrderValidation } from './orders.validation';
import { OrderController } from './orders.controller';
import { USER_ROLE } from '../user/user.constant';
import { authOptional } from '../../../middlewares/authOptional';

const router = express.Router();

router.post(
  '/',
  authOptional ,
  validateRequest(OrderValidation.createOrderSchema),
  OrderController.createOrder
);

router.patch(
  '/:id/status',
  auth(USER_ROLE.ADMIN), // Only staff can update status
  validateRequest(OrderValidation.updateStatusSchema),
  OrderController.updateStatus
);

router.get(
  '/',
  auth(USER_ROLE.ADMIN),
  OrderController.getAllOrders
);

// Authenticated users can view their own orders
router.get(
  '/:id',
   auth(USER_ROLE.ADMIN),
  OrderController.getOrderById
);

export const OrderRoutes = router;

