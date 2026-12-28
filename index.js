const express = require("express");
const dotenv = require("dotenv");
dotenv.config();
require("./db")
const UserRoute = require("./routes/userRoute")
const bookRoute = require("./routes/bookRoute")
const borrowRoute = require("./routes/borrowingRoute")

const app = express();

const PORT = 3000;

app.use(express.json());

app.use(UserRoute)
app.use(bookRoute)
app.use(borrowRoute)

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});