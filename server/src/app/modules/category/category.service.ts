import { ensureExists } from '../../utils/isExist';
import { ICategory } from './category.interface';
import QueryBuilder from '../../builder/queryBuilder';
import { Category } from './category.model';
import { USER_ROLE } from '../user/user.constant';
import { StatusFullError } from '../../error/StatusFullError';
import { httpStatus } from '../../interface/httpStatus';

//Create a category
const createCategory = async (payload: ICategory) => {
  // Generate slug if not provided
  if (!payload.slug) {
    payload.slug = payload.name.toLowerCase().replace(/\s+/g, '-');
  }
  const category = await Category.create(payload);
  return category;
};

//Get a single category
const getCategoryById = async (id: string) => {
  const category = await Category.findOne({_id: id, isActive: true});
  ensureExists(category, "Category not found!");
  return category;
};

//Get all category
const getAllCategories = async (query: Record<string, unknown>, user?: { role?: string }) => {

  const categoryQuery = Category.find();
  
  const queryBuilder = new QueryBuilder<ICategory>(categoryQuery, query,user?.role)
    .search(['name', 'description'])
    .filter()
    .sort()
    .paginate()
    .fields();

  const categories = await queryBuilder.modelQuery;
  const meta = await queryBuilder.countTotal();

  return {
    meta,
    data: categories,
  };
};

//Update a category
const updateCategory = async (id: string, payload: Partial<ICategory>) =>
  
  {

     const existingCategory = await Category.findOne({ _id: id });
  ensureExists(existingCategory, 'Category  not found');

  
   if (payload.name && !payload.slug) {
    payload.slug = payload.name.toLowerCase().replace(/\s+/g, '-');
  }

  return await Category.findByIdAndUpdate(id, payload, { new: true });
};

const toggleCategory = async (id: string) => {
 const category = await Category.findById(id);
  ensureExists(category, "Category not found!");

    // Prevent deactivation if products exist
  if (category.isActive && category.productCount > 0) {
    throw new StatusFullError(false, 'CONFLICT', httpStatus.CONFLICT , `Cannot deactivate: Category contains ${category.productCount} active product(s)` );
  }

  return category.toggleStatus();
};

export const CategoryService = {
  createCategory,
  getCategoryById,
  getAllCategories,
  updateCategory,
  toggleCategory,
};

