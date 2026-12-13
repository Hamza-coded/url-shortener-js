import AppError from "../utils/appError.js";
import prisma from "../config/db.js";
import bcrypt from "bcrypt"
import crypto from "crypto"
import { sendVerificationEmail } from "./nodemailer.service.js";
import { refreshTokenGeneration,accessTokenGeneration , verifyRefreshToken } from "../utils/token functions.js";


export const registerService = async (name ,username,email,password)=>{
    const otp = crypto.randomInt(100000,1000000).toString()
    const usernameExist = await prisma.users.findUnique({where:{username}})
    if (usernameExist){
        if(usernameExist.is_verified == true){
            throw new AppError("userna already exist",409)
        }
    }
    const emailExist = await prisma.users.findUnique({where:{email}})
    if (emailExist){
        if(emailExist.is_verified == true){
            throw new AppError("user already exist",409)
        }
    }
    const OTPHash = crypto
    .createHmac('sha256', process.env.OTP_SECRET)
    .update(otp)
    .digest('hex');
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);
    const passHash = await bcrypt.hash(password,10)
    if(usernameExist && emailExist){
        if (usernameExist.id == emailExist.id){
          await prisma.users.update({where:{id : usernameExist.id},data:{name,password:passHash}})
          const otpfind = await prisma.otps.findFirst({where:{user_id : usernameExist.id}})
          if(otpfind){
            await prisma.otps.update({where: {user_id: usernameExist.id },data: {otp: OTPHash,expires_at: expiresAt}})
          } else{
            await prisma.otps.create({data:{user_id:emailExist.id,otp:OTPHash,expires_at:expiresAt}})  
          }
        }else{
            throw new AppError("user already exist",409)
        }
    }
    else if (usernameExist || emailExist)
        throw new AppError("user already exist",409)
    else{
        
        const user = await prisma.users.create({data:{name,username,email,password:passHash,is_verified:false}})
        await prisma.otps.create({data:{user_id:user.id,otp:OTPHash,expires_at:expiresAt}})  
    }

    await sendVerificationEmail(email,name,otp)
    

}
export const otpService = async (userId,otp)=>{
   const otpHash =  crypto.createHmac("sha256", process.env.OTP_SECRET).update(otp).digest("hex");
   const otpdb = await prisma.otps.findFirst({where:{user_id:userId}})
   if (!otpdb)
    throw new AppError("otp not found",404)
   const currentDate = new Date(Date.now())
   if(currentDate>otpdb.expires_at|| otpdb.otp != otpHash)
    throw new AppError("invalid otp",401)
   try {
    await prisma.users.update({where:{id:userId},data:{is_verified:true}})
    await prisma.otps.delete({where:{user_id:userId}})
   } catch (error) {
    throw AppError("record does not found",404)
   }
   const session = await prisma.sessions.create({data:{user_id:userId,is_revoked:false}})
   const refreshToken = refreshTokenGeneration(userId,session.id)
   const refreshTokenHash = crypto.createHmac("sha256",process.env.REFRESH_HASH_KEY).update(refreshToken).digest("hex")
   await prisma.sessions.update({where:{id:session.id},data:{refresh_token_hash:refreshTokenHash}})
   const accessToken = accessTokenGeneration(userId,session.id)
   return {refreshToken:refreshToken,accessToken:accessToken}
   
}
export const resendOtpService = async (userId)=>{
    const userExist = await prisma.users.findFirst({where:{id : userId,is_verified:false}})
    if (!userExist)
        throw new AppError("user does not exist",404)
    const otpExist = await prisma.otps.findFirst({where:{user_id:userId}})
    if(!otpExist)
        throw new AppError("otp does not exist",404)
    const currentDate = new Date(Date.now())
    if (currentDate<otpExist.cool_down)
        throw new AppError("cool is still applicable",429)
    const newOtp = crypto.randomInt(100000,1000000).toString()
    const newDate = new Date(Date.now()+ 5 * 60 * 1000)
    console.log("aaya");
    
    const otpHash = crypto.createHmac('sha256', process.env.OTP_SECRET).update(newOtp).digest('hex');
    const newCoolDownDate = new Date(Date.now()+3*60*1000)
    await prisma.otps.update({where:{user_id:userId},data:{otp:otpHash,expires_at:newDate,cool_down:newCoolDownDate,attempts:0}})
    await sendVerificationEmail(userExist.email,userExist.name,newOtp)
}
export const loginService = async (usernameOrEmail,password)=>{
    const user = await prisma.users.findFirst({where:{OR:[
        {email:usernameOrEmail},{username:usernameOrEmail}
    ],is_verified:true}})
    if(!user)
        throw new AppError("user does not exist",404)
    const passcheck = await bcrypt.compare(password,user.password)
    if (!passcheck)
        throw new AppError("user does not exiqqst",404)
   const session = await prisma.sessions.create({data:{user_id:user.id,is_revoked:false}})
   const refreshToken = refreshTokenGeneration(user.id,session.id)
   const refreshTokenHash = crypto.createHmac("sha256",process.env.REFRESH_HASH_KEY).update(refreshToken).digest("hex")
   await prisma.sessions.update({where:{id:session.id},data:{refresh_token_hash:refreshTokenHash}})
   const accessToken = accessTokenGeneration(user.id,session.id)
   return {refreshToken:refreshToken,accessToken:accessToken}
}
export const logoutService = async (sessionId,userId)=>{
    await prisma.sessions.deleteMany({
    where: {
      id: sessionId,
      user_id : userId
    },
  });

}  
export const logoutAllService = async (userId)=>{
    await prisma.sessions.deleteMany({
    where: {
      user_id : userId
    },
  });

}     
export const refreshService = async (refreshToken)=>{
    const payload = verifyRefreshToken(refreshToken)
    if (!payload)
        return false
    const {userId , sessionId} = payload
    if(!(userId&&sessionId))
        return false 
    const session = await prisma.sessions.findFirst({where:{user_id:userId,id:sessionId}})
    if (!session)
        return false
     const refreshTokenHash = crypto.createHmac("sha256",process.env.REFRESH_HASH_KEY).update(refreshToken).digest("hex")
    if (session.refresh_token_hash !== refreshTokenHash){
        await prisma.sessions.deleteMany({where:{user_id:userId,id:sessionId}})
        return false
    } 
    const newAccessToken = accessTokenGeneration(userId,sessionId)
    const newRefreshToken = refreshTokenGeneration(userId,sessionId)
    const newrefreshTokenHash = crypto.createHmac("sha256",process.env.REFRESH_HASH_KEY).update(newRefreshToken).digest("hex")   
   await prisma.sessions.updateMany({where:{user_id:userId,id:session.id},data:{refresh_token_hash:newrefreshTokenHash}})
    return {newRefreshToken,newAccessToken}
}
export const changePasswordService = async (userId,oldPassword,newPassword)=>{
    const user = await prisma.users.findUnique({where:{id:userId}})
    if (!user)
        throw new AppError("user not found",404)
    const passCheck = await bcrypt.compare(oldPassword,user.password)
    if (!passCheck)
        throw new AppError("invalid credentials",401)
    const newPasswordHash = await bcrypt.hash(newPassword,10)
    await prisma.$transaction(async (tx) => {
    await tx.users.update({
        where: { id: userId },
        data: { password: newPasswordHash }
    })

    await tx.sessions.deleteMany({
        where: { user_id: userId }
    })
})
}