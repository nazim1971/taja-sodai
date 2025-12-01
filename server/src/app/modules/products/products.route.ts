import { Router } from 'express';
import auth from '../../../middlewares/auth';
import { USER_ROLE } from '../user/user.constant';
import { parseMultipleImagesWithData } from '../../utils/photoUploader';
import validateRequest from '../../../middlewares/validateRequest';
import { ProductValidation } from './products.validation';
import { ProductController } from './products.controller';
import { authOptional } from '../../../middlewares/authOptional';


const router = Router();

router.post(
  '/',
  auth(USER_ROLE.ADMIN),
  ...parseMultipleImagesWithData(),
  validateRequest(ProductValidation.createProduct),
  ProductController.createProduct
);

router.get('/:id', ProductController.getProductById);
router.get('/', authOptional ,ProductController.getAllProducts);

router.patch(
  '/:id',
  auth(USER_ROLE.ADMIN),
  ...parseMultipleImagesWithData(),
  validateRequest(ProductValidation.updateProduct),
  ProductController.updateProduct
);

//Change status
router.patch(
  '/:id/toggle-status',
  auth(USER_ROLE.ADMIN),
  ProductController.toggleProductStatus
);


export const ProductRoute = router;


