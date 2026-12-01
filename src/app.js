import express from "express"
import cookieParser from "cookie-parser"
import authRouter from "./routers/auth.router.js";
import userRouter from "./routers/user.router.js";
import postRouter from "./routers/post.roter.js";

const app = express();


app.use(express.json());
app.use(cookieParser());

app.use('/api/auth',authRouter)
app.use('/api/users',userRouter)
app.use('/api',postRouter)

export default app