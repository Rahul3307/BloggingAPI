import {Router} from 'express'
import * as commentController from "../controller/comment.controller.js"
import middleWare from '../middleware/authMiddleware.js'
import commentController from "../controller/comment.controller.js"

const commentRouter = Router();

commentRouter.put('/comments/:id',middleWare,)
commentRouter.delete('/comments/:id',middleWare,)