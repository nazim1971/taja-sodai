import { z } from 'zod';
import { OrderStatus } from './orders.interface';

const orderItemSchema = z.object({
  product: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid product ID'),
  quantity: z.number().int().positive(),
  priceAtOrder: z.number().positive().optional()
});

const createOrderSchema = z.object({
  // body: z.object({
    items: z.array(orderItemSchema).nonempty(),
    shippingAddress: z.string().min(10, 'Shipping address must be at least 10 characters'), // Simplified to single string
    contact: z.object({
      name: z.string().min(3, 'Name must be at least 3 characters'),
      email: z.string().email('Invalid email address'),
      phone: z.string().min(6, 'Phone must be at least 6 characters')
    }),
    guestEmail: z.string().email('Invalid guest email').optional() // Added guestEmail
  // })
});


const updateStatusSchema = z.object({
  body: z.object({
    status: z.nativeEnum(OrderStatus, {
      errorMap: () => ({ message: 'Invalid order status' })
    }),
    notes: z.string().optional()
  })
});


export const OrderValidation = {
  createOrderSchema,
  updateStatusSchema
};