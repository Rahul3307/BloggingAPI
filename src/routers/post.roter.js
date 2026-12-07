import { Router } from "express";
import * as postController from "../controller/post.controller.js"
import middleWare from "../middleware/authMiddleware.js"
import * as likeController from "../controller/like.controller.js"
import * as commentController from "../controller/comment.controller.js"

const postRouter = Router()

postRouter.post('/posts',middleWare,postController.createPost)
postRouter.get('/posts',middleWare,postController.getAllPost)
postRouter.get('/posts/:id',middleWare,postController.getPostById)
postRouter.put('/posts/:id',middleWare,postController.updatePost)
postRouter.delete('/posts/:id',middleWare,postController.deletePost)
postRouter.post('/posts/:id/like',middleWare,likeController.likePost)
postRouter.post('/posts/:id/dislike',middleWare,likeController.disLikePost)
postRouter.get('/posts/:id/likes',middleWare,likeController.getUserWhoLiked)
postRouter.delete('/posts/:id/like',middleWare,likeController.unlikePost)
postRouter.post('/posts/:id/comments',middleWare,commentController.addComment)
postRouter.get('/posts/:id/comments',middleWare,commentController.getAllComments)
 
export default postRouter