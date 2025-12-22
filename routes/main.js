import { Router } from "express";
const router = Router();
import {
  home_get,
  order_details_get,
  search_orders_get,
  kurye_sefi_ekrani_get,
  about_get,
  move_to_shelf_get,
  dispatch_batch_toggle_get,
  send_courier_get,
  finish_delivery_get,
} from "../controllers/ordersController.js";

router.get("/", home_get);
router.get("/kurye-sefi-ekrani", kurye_sefi_ekrani_get);
router.get("/about", about_get);
router.get("/search", search_orders_get);
router.get("/order/:id", order_details_get);
router.get("/move-to-shelf/:id", move_to_shelf_get);
router.get("/dispatch-batch/add/:orderId", dispatch_batch_toggle_get);
router.get("/send-courier", send_courier_get);
router.get("/finish-delivery/:orderId", finish_delivery_get);

export default router;
