import { verifyAccessToken } from "../utils/token functions.js";
import AppError from "../utils/appError.js";

export const verifyAccessTokenMiddleware = (req,res,next)=>{
    const header = req.headers.authorization
    const bearerString = header?.startsWith("Bearer ")
    if (!bearerString)
        throw new AppError("no access token",401)
    console.log(header);
    
    const token = header.slice(7)
    const payload = verifyAccessToken(token)
    if (!payload)
        throw new AppError("invalid token",401)
    const sessionId = payload.sessionId 
    const userId = payload.userId
    if (!(sessionId&&userId))
        throw new AppError("invalid details",401)
    req.sessionId = sessionId
    req.userId = userId
    next()
}
