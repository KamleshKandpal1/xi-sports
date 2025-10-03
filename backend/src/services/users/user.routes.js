import { Router } from "express";
import { getUser, loginUser, logoutUser, registerUser, updatePassword, updateUserProfile } from "./user.controller.js";
import { verifyUserJWT } from "../../middleware/auth.middleware.js";
import { upload } from "../../middleware/multer.middleware.js";

const router = Router();

router.route("/register-user").post(registerUser);
router.route("/login-user").post(loginUser);
router.route("/logout-user").post(logoutUser);
router.route("/get-user").get(verifyUserJWT, getUser);
router.route("/update-user-profile").post(verifyUserJWT,upload.single("avatar"), updateUserProfile);
router.route('/change-password').post(verifyUserJWT,updatePassword)
export default router;
