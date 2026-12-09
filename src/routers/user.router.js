import { Router } from "express";
import middleWare from "../middleware/authMiddleware.js"
import * as userController from "../controller/user.controller.js"
import * as postController from "../controller/post.controller.js"
import * as followController from "../controller/follow.controller.js"

const userRouter = Router();

userRouter.get('/me',middleWare,userController.getUser)
userRouter.put('/me',middleWare,userController.updateUser)
userRouter.delete('/me',middleWare,userController.deleteUser)
userRouter.get('/:id/posts',middleWare,postController.getAllPostOfAUser)
userRouter.post('/:id/follow',middleWare,followController.followUser)
userRouter.delete('/:id/follow',middleWare,followController.unfollowUser)


export default userRouter