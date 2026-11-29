import AppResponse from "../schemas/response schemas.js";
import { registerService } from "../services/auth.service.js";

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