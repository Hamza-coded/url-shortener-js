import AppResponse from "../schemas/response schemas.js";
import { registerService, otpService} from "../services/auth.service.js";

export const registerController = async (req, res, next) => {
        const { name, username, email, password } = req.body;

        const user = await registerService(
            name,
            username,
            email,
            password
        );

        return res.status(201).json(new AppResponse("registered succesully",null))
}
export const otpVerificationController = async (req, res, next) => {
       const {userId,otp} = req.body;
       const {refreshToken , accessToken } = await otpService(userId,otp)
       res.cookie("refreshToken", refreshToken, {
        httpOnly: true,                   
        secure: true, 
        maxAge: 15 * 24 * 60 * 60 * 1000
});
        return res.status(200).json(new AppResponse("verified successfully",{accessToken}))
}