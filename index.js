const express = require("express");
require("./db")
const UserRoute = require("./routes/userRoute")

const app = express();

const PORT = 3000;

app.use(express.json());

app.use(UserRoute)


app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});