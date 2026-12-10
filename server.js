import app from "./src/app.js";
import connecetDb from "./src/database/db.js";
import config from "./src/database/config.js";

// connecetDb()

// app.listen(config.PORT,()=>{
//     console.log("Server running")
// })

// Wait for MongoDB connection before starting the HTTP server
await connecetDb()

// Start listening for incoming requests on the configured port
app.listen(config.PORT,()=>{
    console.log("Server running")
})