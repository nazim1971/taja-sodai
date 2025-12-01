// category.model.ts
import { Schema, model } from 'mongoose';
import { ICategory } from './category.interface';

const categorySchema = new Schema<ICategory>({
  name: { type: String, required: true, unique: true },
  slug: { type: String, required: true, unique: true },
  image: { type: String, required: true },
  description: { type: String },
  productCount: { type: Number, default: 0, min: 0 },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

// Instance methods
categorySchema.methods = {
  async toggleStatus() {
    this.isActive = !this.isActive;
    await this.save();
    return this;
  }
};

export const Category = model<ICategory>('Category', categorySchema);