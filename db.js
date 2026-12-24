require("dotenv").config();

const mongoose = require("mongoose");

mongoose.connect(process.env.MONGODB_URI).then(() => {console.log("Database Connection Sucessful...")}).catch((err) => {console.log("An unexpected error occurred:" + err)});
