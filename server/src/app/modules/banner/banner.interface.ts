import { Document, Types } from "mongoose";
import { ProductsReference, TProduct } from "../products/products.interface";

export interface IBanner extends Document {
  title: string;
  image: string;
  product: ProductsReference;
  isActive: boolean;
  // Methods
  toggleStatus(): Promise<IBanner>;
}

// For population/references
export type BannerReference = Types.ObjectId | IBanner;

// Type guard for populated product
export function isProductPopulated(product: ProductsReference | TProduct): product is TProduct {
  return (product as TProduct).isActive !== undefined;
}