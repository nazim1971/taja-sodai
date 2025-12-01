import { z } from 'zod';

const createCategory = z.object({
  body: z.object({
    name: z.string().min(3).max(50),
    description: z.string().optional(),
    isActive: z.boolean().optional().default(true)
  }),
});

const updateCategory = z.object({
  body: z.object({
    name: z.string().min(3).max(50).optional(),
    description: z.string().optional(),
    isActive: z.never().optional()
  }),
});



export const CategoryValidation = {
  createCategory,
  updateCategory
};