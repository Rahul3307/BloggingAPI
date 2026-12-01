import { Router } from "express";
import * as postController from "../controller/post.controller.js"
import middleWare from "../middleware/authMiddleware.js"

const postRouter = Router()

postRouter.post('/posts',middleWare,postController.createPost)
postRouter.get('/posts',postController.getAllPost)
postRouter.get('/posts/:id',postController.getPostById)

export default postRouter