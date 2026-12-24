const router = require("express").Router();

const { createUser } = require("../controllers/userController");


router.post("/api/user/register", createUser)


module.exports = router;