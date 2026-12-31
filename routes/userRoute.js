const router = require("express").Router();

const {
  createUser,
  verifyEmail,
  loginUser,
  getMyProfile,
  updateMyProfile,
  getAllUsers,
  getUser,
  updateUserStatus,
  updateUserRole
} = require("../controllers/userController");

const { authenticate } = require("../middlewares/authentication");
const { authorize } = require("../middlewares/authorization");

// Public auth routes
router.post("/api/users/register", createUser);
router.post("/api/users/verify", verifyEmail);
router.post("/api/users/login", loginUser);

// Logged-in user profile routes 
router.get("/api/users/profile", authenticate, getMyProfile);
router.patch("/api/users/profile", authenticate, updateMyProfile);

// Admin member management routes
router.get(
  "/api/users",
  authenticate,
  authorize("librarian", "admin"),
  getAllUsers,
);
router.get("/api/users/:id", authenticate, authorize("librarian", "admin"), getUser);
router.patch("/api/users/:id/status", authenticate, authorize("librarian", "admin"), updateUserStatus );

router.patch("/api/users/:id/role", authenticate, authorize("admin"), updateUserRole);



module.exports = router;
