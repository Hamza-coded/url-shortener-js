import express from "express"
import { registerController  , otpVerificationController} from "../controllers/auth.controller.js";
import zodValidator from "../utils/zodValidator.js";
import  asyncHandler from "../utils/async handler.js"
import { registerSchema , otpSchema} from "../schemas/request schemas.js";

const authRouter = express.Router()

authRouter.post("/register",zodValidator(registerSchema),asyncHandler(registerController))
authRouter.post("/otp-verification",zodValidator(otpSchema),asyncHandler(otpVerificationController))

export default authRouter
