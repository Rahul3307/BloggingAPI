import { Router } from "express";
import * as postController from "../controller/post.controller.js"
import middleWare from "../middleware/authMiddleware.js"

const postRouter = Router()

postRouter.post('/posts',middleWare,postController.createPost)
postRouter.get('/posts',middleWare,postController.getAllPost)
postRouter.get('/posts/:id',middleWare,postController.getPostById)
postRouter.put('/posts/:id',middleWare,postController.updatePost)
postRouter.delete('/posts/:id',middleWare,postController.deletePost)
 
export default postRouter