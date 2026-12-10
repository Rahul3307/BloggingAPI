import { Router } from "express";
import * as postController from "../controller/post.controller.js"
import middleWare from "../middleware/authMiddleware.js"
import * as likeController from "../controller/like.controller.js"
import * as commentController from "../controller/comment.controller.js"

const postRouter = Router()

// Create a new post and fetch published posts (supports ?q= search)
postRouter.post('/posts',middleWare,postController.createPost)
// postRouter.get('/posts',middleWare,postController.getPosts)
postRouter.get('/posts',middleWare,postController.getAllPost)
// Fetch all posts (published and drafts) created by the authenticated user
postRouter.get('/posts/mine',middleWare,postController.getMyPosts)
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