import express from "express";
import { authRequired } from "../middleware/authMiddleware.js";
import { authorizeRoles, ROLES } from "../middleware/roleMiddleware.js";
import { deleteUser, getUsers, updateUser } from "../controllers/userController.js";

const router = express.Router();

router.use(authRequired, authorizeRoles(ROLES.ADMIN));

router.get("/", getUsers);
router.patch("/:id", updateUser);
router.delete("/:id", deleteUser);

export default router;

