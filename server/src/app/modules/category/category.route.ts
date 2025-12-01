import { Router } from "express";
import { CategoryController } from "./category.controller";
import auth from "../../../middlewares/auth";
import { USER_ROLE } from "../user/user.constant";
import { parseSingleImageWithData } from "../../utils/photoUploader";
import validateRequest from "../../../middlewares/validateRequest";
import { CategoryValidation } from "./category.validation";
import { authOptional } from "../../../middlewares/authOptional";

const router = Router();

router.post(
  "/",
  auth(USER_ROLE.ADMIN),
  ...parseSingleImageWithData(),
  validateRequest(CategoryValidation.createCategory),
  CategoryController.createCategory
);

router.get("/:id", CategoryController.getCategoryById);
router.get("/", authOptional, CategoryController.getAllCategories);

router.patch(
  "/:id",
  auth(USER_ROLE.ADMIN),
  ...parseSingleImageWithData(),
  validateRequest(CategoryValidation.updateCategory),
  CategoryController.updateCategory
);

router.patch(
  "/:id/toggle-status",
  auth(USER_ROLE.ADMIN),
  CategoryController.toggleCategory
);

export const CategoryRoute = router;