import { Router } from "express";
import { verifyTeamJWT } from "../../middleware/auth.middleware.js";
import { createProduct, deleteProduct, deleteSelectedImages, fetchAllProducts, fetchSingleProductsById, updateProduct, updateProductImage } from "./product.controller.js";
import { upload } from "../../middleware/multer.middleware.js";

const router = Router()

router.route('/create_products').post(verifyTeamJWT, upload.array("productImgs",6), createProduct)
router.route('/get_product/:productId').get(fetchSingleProductsById)
router.route('/get_products').get(fetchAllProducts)
router.route('/delete_product/:productId').delete(verifyTeamJWT,deleteProduct,)
router.route('/update_product/:productId').patch(verifyTeamJWT,updateProduct)
router.route('/update_product_images/:productId').put(verifyTeamJWT, upload.array('productImgs',6) ,updateProductImage)
router.route('/delete_product_images/:productId/images').delete(verifyTeamJWT,deleteSelectedImages)

export default router