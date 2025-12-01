import { Schema, model } from 'mongoose';
import { TProduct, TWeightUnit } from './products.interface';

const weightUnitEnum: TWeightUnit[] = ['g', 'kg', 'ml', 'l'];

const productSchema = new Schema<TProduct>(
  {
    name: { type: String, unique:true ,required: true, trim: true },
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
     inStock: { 
      type: Number, 
      required: true, 
      min: 0, 
      default: 0  // Default to "out of stock"
    },
    category: { type: Schema.Types.ObjectId, ref: 'Category', required: true },
    images: { type: [String], default: [], required: true },
    specifications: { type: Map, of: String },
    tags: { type: [String] },
    brand: { type: String, default: 'Taja Sodai' },
    weight: {
      value: { type: Number, min: 0 },
      unit: { type: String, enum: weightUnitEnum },
    },
    isActive: { type: Boolean, default: true },
  },
  { 
    timestamps: true,
    toJSON: { 
      virtuals: true, 
      transform: (doc, ret) => { 
        delete ret.__v; 
        delete ret.id;
        ret.inStock = ret.inStock > 0; // Convert to boolean in API responses
        return ret;
      } 
    }
  }
);

productSchema.index({ name: 'text', description: 'text', tags: 'text', brand: 'text' });
productSchema.index({ category: 1, isActive: 1, price: 1 }); // Compound index


// Virtual for formatted weight
productSchema.virtual('formattedWeight').get(function () {
  if (!this.weight) return undefined;
  return `${this.weight.value} ${this.weight.unit}`;
});

const Product = model<TProduct>('Product', productSchema);
export default Product;


