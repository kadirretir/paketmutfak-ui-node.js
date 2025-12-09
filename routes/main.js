import { Router } from "express";
const router = Router();
import {
  add_to_basket_post,
  home_get,
  order_details_get,
  search_orders_get,
  kurye_sefi_ekrani_get,
  about_get,
} from "../controllers/ordersController.js";

router.get("/", home_get);
router.get("/kurye-sefi-ekrani", kurye_sefi_ekrani_get);
router.get("/about", about_get);
router.get("/search", search_orders_get);
router.get("/order/:id", order_details_get);
router.post("/add-to-basket", add_to_basket_post);

export default router;
