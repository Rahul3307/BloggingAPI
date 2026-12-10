import dotenv from "dotenv"

dotenv.config()

if(!process.env.MONGO_URI){
    throw new Error("MONGO_URI is not defined in the environment variables")
}

if(!process.env.JWT_SECRET){
    throw new Error("JWT_SECRET is not defined in the environment variables")
}

const config = {
    MONGO_URI : process.env.MONGO_URI,
    JWT_SECRET:process.env.JWT_SECRET,
    // PORT:process.env.PORT,
    // Default to port 3000 if PORT is not set in environment variables
    PORT:process.env.PORT || 3000,

}

export default config