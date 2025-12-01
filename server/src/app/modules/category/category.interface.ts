import { Document, Types } from 'mongoose';

export interface ICategory extends Document {
  name: string;
  slug: string;
  image: string;
  description?: string;
  isActive: boolean;
  productCount: number;
  // Methods
  toggleStatus(): Promise<ICategory>;
}

// For population/references
export type CategoryReference = Types.ObjectId  
 