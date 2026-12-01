import { Router } from "express";
import middleWare from "../middleware/authMiddleware.js"
import * as userController from "../controller/user.controller.js"

const userRouter = Router();

userRouter.get('/me',middleWare,userController.getUser)
userRouter.put('/me',middleWare,userController.updateUser)
userRouter.delete('/me',middleWare,userController.deleteUser)


export default userRouter