import AppError from "../utils/appError.js";
import prisma from "../config/db.js";
import bcrypt from "bcrypt"
import crypto from "crypto"
import { sendVerificationEmail } from "./nodemailer.service.js";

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