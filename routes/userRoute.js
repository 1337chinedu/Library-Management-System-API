const router = require("express").Router();

const { createUser, verifyEmail, getUser, getAllUsers } = require("../controllers/userController");


router.post("/api/user/register", createUser)
router.post("/api/user/verify", verifyEmail )
router.get("/api/user/profile/:id", getUser)
router.get("/api/users", getAllUsers)


module.exports = router;