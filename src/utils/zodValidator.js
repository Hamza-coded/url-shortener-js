import AppError from "./appError.js";

const zodValidator = (schema)=>(req,res,next)=>{
  const data = req.body
  const result = schema.safeParse(data);
  if(!result.success)
    throw new AppError("invalid details",400);
  return next ()

}
export default zodValidator
