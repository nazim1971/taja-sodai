import { Router } from "express";
import { UserRoute } from "../modules/user/user.route";
import { AuthRoute } from "../modules/auth/auth.route";
import { BlogRoute } from "../modules/blog/blog.route";
import { MessageRoute } from "../modules/message/message.route";
import { CategoryRoute } from "../modules/category/category.route";
import { ProductRoute } from "../modules/products/products.route";
import { BannerRoutes } from "../modules/banner/banner.route";
import { OrderRoutes } from "../modules/orders/orders.route";

const router = Router();

// Define all module-specific routes
const moduleRoutes = [
  { path: "/user", route: UserRoute },
  { path: "/auth", route: AuthRoute },
  { path: "/category", route: CategoryRoute },
  { path: "/product", route: ProductRoute },
  { path: "/banner", route: BannerRoutes },
   { path: "/order", route: OrderRoutes },
  { path: "/blog", route: BlogRoute },
  { path: "/message", route: MessageRoute },
];

// Register each module's routes
moduleRoutes.forEach((route) => router.use(route.path, route.route));

export default router;
