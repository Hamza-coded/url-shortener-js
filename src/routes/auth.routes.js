import express from "express"
import { registerController  , otpVerificationController,resendOtpController,loginController, logoutController,logoutAllController,refreshController,changePasswordController} from "../controllers/auth.controller.js";
import zodValidator from "../utils/zodValidator.js";
import  asyncHandler from "../utils/async handler.js"
import { registerSchema , otpSchema,loginSchema,changePasswordSchema} from "../schemas/request schemas.js";
import { verifyAccessTokenMiddleware } from "../middlewares/auth.middleware.js";

const authRouter = express.Router()

authRouter.post("/register",zodValidator(registerSchema),asyncHandler(registerController))
authRouter.post("/otp-verification",zodValidator(otpSchema),asyncHandler(otpVerificationController))
authRouter.post("/otp-resend",asyncHandler(resendOtpController))
authRouter.post("/login",zodValidator(loginSchema),asyncHandler(loginController))
authRouter.get("/logout",verifyAccessTokenMiddleware,asyncHandler(logoutController))
authRouter.get("/logout-all",verifyAccessTokenMiddleware,asyncHandler(logoutAllController))
authRouter.get("/refresh",asyncHandler(refreshController))
authRouter.post("/change-password",zodValidator(changePasswordSchema),verifyAccessTokenMiddleware,asyncHandler(changePasswordController))

export default authRouter
