import express from "express"
import cookieParser from "cookie-parser"
import authRouter from "./routers/auth.router.js";
import userRouter from "./routers/user.router.js";
import postRouter from "./routers/post.roter.js";
import commentRouter from "./routers/comment.router.js";

const app = express();


app.use(express.json());
app.use(cookieParser());
// Serve the static frontend files from the public directory
app.use(express.static("public"));

app.use('/api/auth',authRouter)
app.use('/api/users',userRouter)
app.use('/api',postRouter)
app.use('/api/comments',commentRouter)

export default app