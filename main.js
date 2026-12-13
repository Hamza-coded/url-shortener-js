import "dotenv/config"
import  express from "express"
import AppResponse from "./src/schemas/response schemas.js"
import authRouter from "./src/routes/auth.routes.js"
import cookieParser from "cookie-parser"

const app = express()

app.use(express.json())
app.use(cookieParser())
app.use(express.urlencoded({extended:true}))
app.use("/api/auth",authRouter)

app.use((err, req, res, next) => {
 console.log(err.stack);
 
 res.status(err.statusCode||500).json(new AppResponse(err.message||"internal server error",null))
})

app.listen(3000,()=>{
    console.log("app is ruuning")
})
