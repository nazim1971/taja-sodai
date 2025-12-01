import { Schema, model } from "mongoose";
import { IOrder, OrderStatus } from "./orders.interface";

//Order Item Schema
const orderItemSchema = new Schema(
  {
    product: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    quantity: { type: Number, required: true, min: 1 },
    priceAtOrder: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

//Order history schema
const statusHistorySchema = new Schema(
  {
    status: { type: String, enum: Object.values(OrderStatus), required: true },
    changedAt: { type: Date, default: Date.now },
    notes: String,
  },
  { _id: false }
);

//Order schema
const orderSchema = new Schema<IOrder>(
  {
    orderId: { type: String, unique: true },
    user: { type: Schema.Types.ObjectId, ref: "User", default: null },
    guestEmail: { type: String, index: true },
    items: [orderItemSchema],
    shippingAddress: { type: String, required: true },
    contact: {
      name: { type: String, required: true },
      email: { type: String, required: true },
      phone: { type: String, required: true },
    },
    status: {
      type: String,
      enum: Object.values(OrderStatus),
      default: OrderStatus.PENDING,
    },
    statusHistory: [statusHistorySchema],
    totalAmount: { type: Number, required: true, min: 0 },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Auto-generate order ID
orderSchema.pre("save", async function (next) {
  if (!this.isNew) return next();

  try {
    const count = await Order.countDocuments();
    this.orderId = `ORD-${new Date().getFullYear()}-${(count + 1)
      .toString()
      .padStart(4, "0")}`;
    next();
  } catch (error) {
    next(error as Error);
  }
});

// Prevent status changes after completion/cancellation
orderSchema.pre("save", async function (next) {
  if (this.isModified("status")) {
    try {
      // Store the original document before save
      const originalDoc = await Order.findById(this._id);

      if (originalDoc?.status === OrderStatus.DELIVERED) {
        throw new Error("Delivered orders cannot be modified");
      }
      if (originalDoc?.status === OrderStatus.CANCELLED) {
        throw new Error("Cancelled orders cannot be modified");
      }

      // Add to status history with changedAt
      this.statusHistory.push({
        status: this.status,
        changedAt: new Date(),
        notes: originalDoc
          ? `Changed from ${originalDoc.status} to ${this.status}`
          : `Set to ${this.status}`,
      });
      next();
    } catch (error) {
      next(error as Error);
    }
  } else {
    next();
  }
});

// Add indexes
orderSchema.index({ status: 1 });
orderSchema.index({ createdAt: -1 });

export const Order = model<IOrder>("Order", orderSchema);
