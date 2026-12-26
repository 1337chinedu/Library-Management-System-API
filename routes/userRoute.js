const router = require("express").Router();

const { createUser, verifyEmail, getUser, getAllUsers, loginUser } = require("../controllers/userController");

const {authenticate} = require("../middlewares/authentication")
const {authorize} = require("../middlewares/authorization")


router.post("/api/user/register", createUser)
router.post("/api/user/verify", verifyEmail )
router.post("/api/user/login", loginUser)

router.get("/api/user/profile/:id", authenticate, getUser)

router.get("/api/users", authenticate, getAllUsers)


module.exports = router;