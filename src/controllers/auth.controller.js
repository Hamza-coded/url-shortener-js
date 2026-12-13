import AppResponse from "../schemas/response schemas.js";
import { registerService, otpService,resendOtpService,loginService,logoutService,logoutAllService,refreshService,changePasswordService} from "../services/auth.service.js";
import AppError from "../utils/appError.js";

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
export const resendOtpController= async(req,res,next)=>{
        const {userId} = req.body
        if(!userId || (!typeof(userId)=="number"))
                throw new AppError("invalid detail",401)
        await resendOtpService(userId)
        return res.status(200).json(new AppResponse("verified successfully",null))
}
export const loginController = async (req,res,next)=>{
        const {usernameOrEmail,password} = req.body
        const{refreshToken,accessToken} = await loginService(usernameOrEmail,password)
         res.cookie("refreshToken", refreshToken, {
        httpOnly: true,                   
        secure: true, 
        maxAge: 15 * 24 * 60 * 60 * 1000
});
        return res.status(200).json(new AppResponse("logged in successfully",{accessToken}))
}
export const logoutController = async(req,res,next)=>{
        const {userId , sessionId} = req
        await logoutService (sessionId,userId)
        res.clearCookie("refreshToken");
        return res.status(200).json(new AppResponse("logged out successfully"))
}
export const logoutAllController = async(req,res,next)=>{
        const {userId} = req
        await logoutAllService (userId)
        res.clearCookie("refreshToken");
        return res.status(200).json(new AppResponse("got logged out from all devices"))
}
export const refreshController = async(req,res,next)=>{
        const refreshToken = req.cookies.refreshToken
        if(!refreshToken)
                throw new AppError("login first",401)
        const tokensCheck =  await refreshService(refreshToken)
        if (!tokensCheck){
                res.clearCookie("refreshToken")
                return res.status(401).json(new AppResponse("invalid session or token"))
        }
        const{newRefreshToken,newAccessToken} = tokensCheck
        res.cookie("refreshToken", newRefreshToken, {
        httpOnly: true,                   
        secure: true, 
        maxAge: 15 * 24 * 60 * 60 * 1000
        })
        return res.status(200).json(new AppResponse("token rotated successfully",{accessToken:newAccessToken}))
}
export const changePasswordController = async (req,res,next)=>{
        const {userId} = req
        const {oldPassword,newPassword} = req.body
        await changePasswordService (userId,oldPassword,newPassword)
        res.clearCookie("refreshToken");
        return res.status(200).json(new AppResponse("Password Updated"))
}
