import { Router } from "express";
import { verifyTeamJWT } from "../../middleware/auth.middleware.js";
import { createInventory, deleteInventory, fetchAllInventory, updateStock } from "./inventory.controller.js";

const router = Router()

router.route('/create_inventory').post(verifyTeamJWT,createInventory);
router.route('/fetch_all_inventory').get(verifyTeamJWT,fetchAllInventory);
router.route('/update_stock/:inventoryId').put(verifyTeamJWT,updateStock); 
router.route('/delete_inventory/:inventoryId').delete(verifyTeamJWT,deleteInventory); 

export default router