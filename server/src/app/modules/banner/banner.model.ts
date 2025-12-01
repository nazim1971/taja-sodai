import { Schema, model } from 'mongoose';
import { IBanner } from './banner.interface';

const bannerSchema = new Schema<IBanner>({
  title: { type: String, required: true },
  image: { type: String, required: true },
  product: { type: Schema.Types.ObjectId, ref: 'Product', required: true},
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

// Instance methods
bannerSchema.methods = {
  async toggleStatus() {
    this.isActive = !this.isActive;
    await this.save();
    return this;
  }
};

export const Banner = model<IBanner>('Banner', bannerSchema);