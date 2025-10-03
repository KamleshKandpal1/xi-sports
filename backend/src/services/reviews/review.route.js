import { Router } from "express";
import { verifyUserJWT } from "../../middleware/auth.middleware.js";
import { addReview, deleteReview, fetchAverageRate, fetchProductReviews, updateReview } from "./review.controller.js";

const router =  Router()

router.route('/add_review/:productId').post(verifyUserJWT,addReview)
router.route('/update_review/:reviewId').patch(verifyUserJWT,updateReview)
router.route('/delete_review/:reviewId').delete(verifyUserJWT,deleteReview)
router.route('/product_review/:productId').get(verifyUserJWT,fetchProductReviews)
router.route('/product/:productId/average').get(verifyUserJWT,fetchAverageRate)
export default  router