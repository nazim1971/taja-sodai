import { Router } from "express";
import { BannerController } from "./banner.controller";
import { USER_ROLE } from "../user/user.constant";
import { parseSingleImageWithData } from "../../utils/photoUploader";
import { BannerValidation } from "./banner.validation";
import auth from "../../../middlewares/auth";
import validateRequest from "../../../middlewares/validateRequest";
import { authOptional } from "../../../middlewares/authOptional";

const router = Router();

router.post(
  "/",
  auth(USER_ROLE.ADMIN),
  ...parseSingleImageWithData(),
  validateRequest(BannerValidation.createBanner),
  BannerController.createBanner
);

router.get("/:id", BannerController.getBannerById);
router.get("/", authOptional, BannerController.getAllBanners);

router.patch(
  "/:id",
  auth(USER_ROLE.ADMIN),
  ...parseSingleImageWithData(),
  validateRequest(BannerValidation.updateBanner),
  BannerController.updateBanner
);

router.patch(
  "/:id/toggle-status",
  auth(USER_ROLE.ADMIN),
  BannerController.toggleBanner
);

export const BannerRoutes = router;