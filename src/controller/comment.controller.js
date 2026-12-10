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

    res.status(200).json({
        comments,
        message:"Comments fetched successfully"
    })

}

export async function editComment(req,res){
    const postID = req.params.id
    const userID = req.user.userID
    const updateContent = req.body

    const post = await postModel.findById(postID)

    if(!post){
        return res.status(404).json({
            message:"Post not found"
        })
    }

    try{
        const comment = await commentModel.findOneAndUpdate({author:userID,post:postID},updateContent,{
            returnDocument:"after",
            runValidators:true
        })

        if(!comment){
            return res.status(404).json({
                message:"Comment not found"
            })
        }

        res.status(201).json({
            comment,
            message:"Comment updated"
        })
}
    catch(error){
        res.status(500).json({
            message:"Server error"
        })
    }

}

export async function deleteComment(req,res) {
    const postID = req.params.id
    const userID = req.user.userID

    const post = await postModel.findById(postID)

    if(!post){
        return res.status(404).json({
            message:"Post not found"
        })
    }

    const deletedComment = await commentModel.findOneAndDelete({post:postID,author:userID})

    if(!deletedComment){
        return res.status(404).json({
            message:"Comment not found"
        })
    }

    res.status(201).json({
        deletedComment,
        message:"Comment deleted successfully"
    })
    
}