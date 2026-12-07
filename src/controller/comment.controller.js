import commentModel from "../model/comment.model.js";
import postModel from "../model/post.model.js";
import userModel from "../model/user.model.js";

export async function addComment(req,res){

    const userID = req.user.userID
    const postID = req.params.id
    const {content} = req.body

    const user = await userModel.findById(userID)
    if(!user){
        return res.status(404).json({
            message:"UnAuthorized"
        })
    }

    const post = await postModel.findById(postID)
    if(!post){
        return res.status(404).json({
            message:"Post not found"
        })
    }

    const postStatus = post.publicationStatus
    if(postStatus != 'published'){
        return res.status(404).json({
            message:"Post not published"
        })
    }

    const comment = await commentModel.create({
        content:content,
        author:userID,
        post:postID,
    })

    res.status(201).json({
        comment,
        message:"Comment created successfully"
    })

}

export async function getAllComments(req,res){
    const postID = req.params.id

    const post = await postModel.findById(postID)
    if(!post){
        return res.status(404).json({
            message:"Post not found"
        })
    }

    const postStatus = post.publicationStatus
    if(postStatus!='published'){
        return res.status(404).json({
            mesage:"Post not published"
        })
    }

    const comments = await commentModel.find({post:postID})
                            .populate('author','username')
                            

    if(!comments){
        return res.status(404).json({
            message:"Not found"
        })
    }

    res.status(201).json({
        comments,
        message:"Comments fetched successfully"
    })

}