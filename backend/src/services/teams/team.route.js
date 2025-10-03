import { Router } from "express";
import {upload} from '../../middleware/multer.middleware.js'
import { verifyTeamJWT } from '../../middleware/auth.middleware.js'
import { createTeamMember, getMember, loginTeamMember, logoutTeamMember } from "./team.controller.js";

const router = Router()

router.route('/register_team_member').post(upload.single('avatar'),createTeamMember);
router.route('/login_team_member').post(loginTeamMember);
router.route('/logout_team_member').post(verifyTeamJWT,logoutTeamMember);
router.route('/get_member_data').get(verifyTeamJWT,getMember);

export default router