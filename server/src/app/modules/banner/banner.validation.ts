import { z } from 'zod';

const createBanner = z.object({
  body: z.object({
    title: z.string().min(3).max(100),
    product: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid product ID'),
    isActive: z.boolean().optional().default(true)
  }),
});

const updateBanner = z.object({
  body: z.object({
    title: z.string().min(3).max(100).optional(),
    product: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid product ID').optional(),
    isActive: z.never().optional()
  }),
});


export const BannerValidation = {
  createBanner,
  updateBanner
};