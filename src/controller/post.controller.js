import postModel from "../model/post.model.js";
import userModel from "../model/user.model.js";

export async function createPost(req,res){
    const userID = req.user.userID
    const{title,content} = req.body

    const user = await userModel.findById(userID)

    if(!user){
        return res.status(404).json({
            message:"User not found"
        })
    }

    const createdPost = await postModel.create({
        title:title,
        content:content,
        author:user.username,
        userID:userID
    })

    res.status(200).json({
        post:{
            title:createdPost.title,
            content:createdPost.content,
            likes:createdPost.likes,
            author:createdPost.author,
            createDate:createdPost.createdDate,
            updateDate:createdPost.updatedDate
        },
        message:"Post created successfully"
    })

}

export async function getAllPost(req,res){
    const posts = await postModel.find({},{title:1,author:1,likes:1,_id:0})


    if(!posts){
        return res.status(404).json({
            message:"Posts not found"
        })
    }

    const fetchedPosts = posts.map(({title,author,likes})=>({title,author,likes}))

    res.status(200).json({
        fetchedPosts,
        message:"Posts fetched successfully"
    })
}

export async function getPostById(req,res){
    const postId = req.params.id

    const postFetched = await postModel.findById(postId)

    if(!postFetched){
        return res.status(404).json({
            message:"post not found"
        })
    }

    res.status(200).json({
        postFetched:{
            title:postFetched.title,
            content:postFetched.content,
            author:postFetched.author,
            likes:postFetched.likes
        },
        message:"Post fetched successfully"
    })
}