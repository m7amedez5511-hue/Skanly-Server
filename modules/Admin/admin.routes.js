import { Router } from "express";

import { protect, admin } from '../../middelWares/authMiddleware.js';
import { validation } from '../../middelWares/validation.js';
import { asyncHandler } from "../../middelWares/errorMiddleware.js";
import * as AC from "../User/userController.js";

const router = Router();

router.get('/get-all-rgency',protect,admin,  asyncHandler(AC.getUsers));
export default router;