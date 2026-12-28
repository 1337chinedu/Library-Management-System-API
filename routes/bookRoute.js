const router = require("express").Router();

const {createBook, getAllBooks, getOneBook, updateBook,deleteBook} = require("../controllers/bookController");

const { authenticate } = require("../middlewares/authentication");
const { authorize } = require("../middlewares/authorization");
const upload = require("../middlewares/multer");

// Public routes
router.get("/api/books", getAllBooks);
router.get("/api/books/:id", getOneBook);

// Protected routes (Librarian & Admin only)
router.post("/api/books", authenticate, authorize("librarian", "admin"), upload.single("coverImage"),createBook);

router.patch("/api/books/:id", authenticate, authorize("librarian", "admin"), upload.single("coverImage"), updateBook );

router.delete("/api/books/:id", authenticate, authorize("librarian", "admin"), deleteBook );

module.exports = router;
