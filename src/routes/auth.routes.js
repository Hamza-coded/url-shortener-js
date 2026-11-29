import express from "express"
import { registerController } from "../controllers/auth.controller.js";
import zodValidator from "../utils/zodValidator.js";
import  asyncHandler from "../utils/async handler.js"
import { registerSchema } from "../schemas/request schemas.js";

const authRouter = express.Router()

authRouter.post("/register",zodValidator(registerSchema),asyncHandler(registerController))

export default authRouter
