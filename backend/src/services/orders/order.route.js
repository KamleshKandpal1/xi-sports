import { Router } from "express";
import { verifyUserJWT } from "../../middleware/auth.middleware.js";
import { createOrder, fetchAllOrders, fetchAllOrdersByUser, fetchSingleOrder, updateOrderStatus } from "./order.controller.js";

const router = Router()

router.route('/order_placed').post(verifyUserJWT,createOrder)
router.route('/fetch_all_orders').get(verifyUserJWT,fetchAllOrders)
router.route('/fetch_single_order/:orderId').get(verifyUserJWT,fetchSingleOrder)
router.route('/fetch_order_by_user').get(verifyUserJWT,fetchAllOrdersByUser)
router.route('/:orderId/status').put(verifyUserJWT,updateOrderStatus)

export default router