import app from "./src/app.js";
import connecetDb from "./src/database/db.js";
import config from "./src/database/config.js";

connecetDb()

app.listen(config.PORT,()=>{
    console.log("Server running")
})