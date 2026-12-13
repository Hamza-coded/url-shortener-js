import jwt from "jsonwebtoken"

export const refreshTokenGeneration = (userId,sessionId)=>{
    return jwt.sign({userId,sessionId},process.env.REFRESH_TOKEN_KEY,{
        "expiresIn":"15d"
    })
}

export const accessTokenGeneration = (userId,sessionId)=>{
   return jwt.sign({userId,sessionId},process.env.ACCESS_TOKEN_KEY,{
        "expiresIn":"15m"
    })
}

export const verifyRefreshToken = (token)=>{
    try {
        return jwt.verify(token,process.env.REFRESH_TOKEN_KEY)
    } catch (error) {
        return false
    }
}

export const verifyAccessToken = (token)=>{
    try {
        return jwt.verify(token,process.env.ACCESS_TOKEN_KEY)
    } catch (error) {
        return false
    }
}
