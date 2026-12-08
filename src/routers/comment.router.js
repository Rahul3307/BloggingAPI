import {Router} from 'express'
import * as commentController from "../controller/comment.controller.js"
import middleWare from '../middleware/authMiddleware.js'

const commentRouter = Router();

commentRouter.put('/:id',middleWare,commentController.editComment)
commentRouter.delete('/:id',middleWare,commentController.deleteComment)

export default commentRouter