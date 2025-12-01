import { Types } from "mongoose";
import { CategoryReference, ICategory } from "../category/category.interface";

export type TWeightUnit = "g" | "kg" | "ml" | "l";

export type TProduct = {
  name: string;
  description: string;
  price: number;
  inStock: number;
  category: CategoryReference 
  images: string[];
  specifications?: Record<string, string>;
  tags?: string[];
  brand?: string;
  weight: {
    value: number;
    unit: TWeightUnit;
  };
  isActive?: boolean;
};

// For population/references
export type ProductsReference = Types.ObjectId  

export function isCategoryPopulated(category: CategoryReference | ICategory): category is ICategory {
  return (category as ICategory).isActive !== undefined;
}