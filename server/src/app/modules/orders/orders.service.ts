import mongoose from "mongoose";
import { StatusFullError } from "../../error/StatusFullError";
import { httpStatus } from "../../interface/httpStatus";
import Product from "../products/products.model";
import { IOrder, OrderStatus } from "./orders.interface";
import { Order } from "./orders.model";
import { ensureExists } from "../../utils/isExist";
import QueryBuilder from "../../builder/queryBuilder";

const createOrder = async (orderData: Partial<IOrder>) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    // Validate order items
    if (!Array.isArray(orderData.items) || orderData.items.length === 0) {
      throw new StatusFullError(
        false,
        "BAD_REQUEST",
        httpStatus.BAD_REQUEST,
        "Order must include at least one item"
      );
    }

    // 1. Validate all products exist and are available
    const products = await Product.find({
      _id: { $in: orderData.items.map((i) => i.product) },
    }).session(session);

    // Check existence and stock for each item
    for (const item of orderData.items) {
      const product = products.find((p) => p._id.equals(item.product));
      ensureExists(product, `Product ${item.product} not found`);

      if (!product.isActive || product.inStock < item.quantity) {
        throw new StatusFullError(
          false,
          "BAD_REQUEST",
          httpStatus.BAD_REQUEST,
          `Product ${product.name} is ${
            !product.isActive ? "inactive" : "out of stock"
          }`
        );
      }
      // Set priceAtOrder automatically
      item.priceAtOrder = product.price;
    }

    // 2. Calculate total amount
    const totalAmount = orderData.items.reduce((total, item) => {
      const product = products.find((p) => p._id.equals(item.product));
      return total + product.price * item.quantity;
    }, 0);

    // 3. Create order
    const [order] = await Order.create(
      [
        {
          ...orderData,
          totalAmount,
        },
      ],
      { session }
    );

    // 4. Update stock (atomic operation)
    await Product.bulkWrite(
      order.items.map((item) => ({
        updateOne: {
          filter: { _id: item.product },
          update: { $inc: { inStock: -item.quantity } },
        },
      })),
      { session }
    );

    await session.commitTransaction();
    return order;
  } catch (error) {
    await session.abortTransaction();
    throw error; // Let your error handler middleware process this
  } finally {
    session.endSession();
  }
};

const updateOrderStatus = async (
  orderId: string,
  newStatus: OrderStatus,
  notes?: string
) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const order = await Order.findById(orderId).session(session);
    ensureExists(order, "Order not found");

    // Prevent modifying completed orders
    if ([OrderStatus.DELIVERED, OrderStatus.CANCELLED].includes(order.status)) {
      throw new StatusFullError(
        false,
        "CONFLICT",
        httpStatus.CONFLICT,
        `Cannot modify order that is already ${order.status}`
      );
    }

    // Validate status transition (optional but recommended)
    const validTransitions = {
      [OrderStatus.PENDING]: [OrderStatus.CONFIRMED, OrderStatus.CANCELLED],
      [OrderStatus.CONFIRMED]: [OrderStatus.PROCESSING, OrderStatus.CANCELLED],
      [OrderStatus.PROCESSING]: [OrderStatus.DELIVERED, OrderStatus.CANCELLED],
    };

    if (
      validTransitions[order.status] &&
      !validTransitions[order.status].includes(newStatus)
    ) {
      throw new StatusFullError(
        false,
        "BAD_REQUEST",
        httpStatus.BAD_REQUEST,
        `Invalid status transition from ${order.status} to ${newStatus}`
      );
    }

    // Update order status with proper history tracking
    order.status = newStatus;
    order.statusHistory.push({
      status: newStatus,
      changedAt: new Date(), // Add required timestamp
      notes: notes || `Status changed to ${newStatus}`,
    });

    // Special handling for cancellations (optional)
    if (newStatus === OrderStatus.CANCELLED) {
      await restoreProductStock(order, session); // Implement this function to restore stock
    }

    await order.save({ session });
    await session.commitTransaction();
    return order;
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};

// Helper function to restore product stock when order is cancelled
const restoreProductStock = async (
  order: IOrder,
  session: mongoose.ClientSession
) => {
  await Product.bulkWrite(
    order.items.map((item) => ({
      updateOne: {
        filter: { _id: item.product },
        update: { $inc: { inStock: item.quantity } },
      },
    })),
    { session }
  );
};

const getOrderById = async (id: string) => {
  const order = await Order.findById(id)
    .populate("user", "name email")
    .populate("items.product", "name price images");

  ensureExists(order, "Order not found!");
  return order;
};

const getAllOrders = async (query: Record<string, unknown>) => {
  const orderQuery = Order.find().populate({
    path: "user",
    select: "name email",
    options: { lean: true },
  });
  const queryBuilder = new QueryBuilder<IOrder>(orderQuery, query)
    .search(["orderId", "contact.email", "contact.phone"])
    .sort()
    .paginate()
    .fields();

  const orders = await queryBuilder.modelQuery;
  const meta = await queryBuilder.countTotal();

  return {
    meta,
    data: orders,
  };
};
  

export const OrderService = {
  createOrder,
  updateOrderStatus,
  getOrderById,
  getAllOrders,
};
