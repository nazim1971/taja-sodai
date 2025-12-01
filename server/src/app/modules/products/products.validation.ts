import { z } from 'zod';

const weightUnitSchema = z.enum(['g', 'kg', 'ml', 'l']);

const createProduct = z.object({
  body: z.object({
    name: z.string().min(3).max(100),
    description: z.string().min(10).max(2000),
    price: z.number().positive(),
    category: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid category ID'),
    specifications: z.record(z.string()).optional(),
    tags: z.array(z.string()).optional(),
    brand: z.string().optional().default('Taja Sodai'),
    weight: z.object({
      value: z.number().positive(),
      unit: weightUnitSchema,
    }).optional(),
    isActive: z.boolean().optional().default(true),
  }),
});

const updateProduct = z.object({
  body: z.object({
    name: z.string().min(3).max(100).optional(),
    description: z.string().min(10).max(2000).optional(),
    price: z.number().positive().optional(),
    category: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid category ID').optional(),
    images: z.array(z.string().url()).optional(),
    specifications: z.record(z.string()).optional(),
    tags: z.array(z.string()).optional(),
    brand: z.string().optional(),
    weight: z.object({
      value: z.number().positive(),
      unit: weightUnitSchema,
    }).optional(),
    isActive: z.never().optional()
  }),
});

export const ProductValidation = {
  createProduct,
  updateProduct,
};