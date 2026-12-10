import { Router } from "express";
import middleWare from "../middleware/authMiddleware.js"
import * as userController from "../controller/user.controller.js"
import * as postController from "../controller/post.controller.js"
import * as followController from "../controller/follow.controller.js"

const userRouter = Router();

// Fetch the currently authenticated user's profile
userRouter.get('/me',middleWare,userController.getUser)
// Fetch the authenticated user's followers and following lists
userRouter.get('/me/followers',middleWare,userController.getFollowers)
userRouter.get('/me/following',middleWare,userController.getFollowing)
// Update or delete the authenticated user's account
userRouter.put('/me',middleWare,userController.updateUser)
userRouter.delete('/me',middleWare,userController.deleteUser)
// Search users by username or bio
userRouter.get('/search',middleWare,userController.searchUsers)
// Follow or unfollow a target user by ID
userRouter.post('/:id/follow',middleWare,userController.followUser)
userRouter.delete('/:id/follow',middleWare,userController.unfollowUser)
// Fetch followers or following list for a specific user by ID
userRouter.get('/:id/followers',middleWare,userController.getFollowers)
userRouter.get('/:id/following',middleWare,userController.getFollowing)
// Fetch all published posts by a specific user
userRouter.get('/:id/posts',middleWare,postController.getAllPostOfAUser)
userRouter.post('/:id/follow',middleWare,followController.followUser)
userRouter.delete('/:id/follow',middleWare,followController.unfollowUser)
userRouter.get('/:id/followers',middleWare,followController.getFollowers)
userRouter.get('/:id/following',middleWare,followController.getFollowing)


export default userRouter