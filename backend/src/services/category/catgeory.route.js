import { Router } from "express";
import { verifyTeamJWT } from "../../middleware/auth.middleware.js";
import { activeToggle, createCategory, deleteCategoryById, getCategories, getSingleCategoryById, updateCategory, updateImage } from "./category.controller.js";
import { upload } from "../../middleware/multer.middleware.js";

const router = Router()

router.route('/create_category').post(verifyTeamJWT, upload.single('categoryImg'), createCategory)
router.route('/get_single_category/:categoryId').get(verifyTeamJWT, getSingleCategoryById)
router.route('/get_categories').get(verifyTeamJWT, getCategories)
router.route('/delete_category/:categoryId').delete(verifyTeamJWT, deleteCategoryById)
router.route('/change_active_status/:categoryId').put(verifyTeamJWT, activeToggle)
router.route('/update_category/:categoryId').patch(verifyTeamJWT,updateCategory)
router.route('/update_image/:categoryId').put(verifyTeamJWT,upload.single('categoryImg') ,updateImage)

export default router;