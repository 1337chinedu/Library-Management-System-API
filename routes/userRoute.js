const router = require("express").Router();

const { createUser, verifyEmail, getUser, getAllUsers, loginUser } = require("../controllers/userController");

const {authenticate} = require("../middlewares/authentication")
const {authorize} = require("../middlewares/authorization")


router.post("/api/users/register", createUser)
router.post("/api/users/verify", verifyEmail )
router.post("/api/users/login", loginUser)

router.get("/api/users/profile/:id", authenticate, getUser)

router.get("/api/users", authorize("librarian", "admin"), getAllUsers)


module.exports = router;