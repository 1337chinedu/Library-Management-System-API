const router = require("express").Router();

const { borrowBook, getMyBorrowings, returnBook, getAllBorrowings, getOverdueBorrowings } = require("../controllers/borrowingController");

const { authenticate } = require("../middlewares/authentication");
const { authorize } = require("../middlewares/authorization");

// Logged-in users
router.post("/api/borrowings", authenticate, borrowBook);
router.get("/api/borrowings/my", authenticate, getMyBorrowings);
router.patch("/api/borrowings/:id/return", authenticate, returnBook);

// Librarian / Admin only
router.get("/api/borrowings", authenticate, authorize("librarian", "admin"), getAllBorrowings );
router.get("/api/borrowings/overdue", authenticate, authorize("librarian", "admin"), getOverdueBorrowings);



module.exports = router;
