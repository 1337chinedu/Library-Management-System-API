const borrowModel = require("../models/borrowModel");
const bookModel = require("../models/bookModel");

// 1. Borrow a book (POST /api/borrowings)
exports.borrowBook = async (req, res) => {
  try {
    const bookId = req.body.bookId;
    const userId = req.user._id; // Comes from your authenticate middleware

    if (!bookId) {
      return res.status(400).json({
        message: "Please provide a bookId."
      });
    }

    // Step 1: Check if the book exists
    const book = await bookModel.findById(bookId);
    if (!book) {
      return res.status(404).json({
        message: "Book not found."
      });
    }

    // Step 2: Check if copies are available
    if (book.availableCopies <= 0) {
      return res.status(400).json({
        message: "Sorry, this book is currently unavailable."
      });
    }

    // Step 3: Set due date to 14 days from today
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 14);

    // Step 4: Create the borrowing record
    const borrowData = {
      user: userId,
      book: bookId,
      dueDate: dueDate
    };

    const newBorrow = await borrowModel.create(borrowData);

    // Step 5: Reduce availableCopies by 1 and save the book
    book.availableCopies = book.availableCopies - 1;
    await book.save();

    res.status(201).json({
      message: "Book borrowed successfully.",
      data: newBorrow
    });

  } catch (err) {
    res.status(500).json({
      message: "An unexpected error occurred.",
      error: err.message
    });
  }
};


// 2. Get logged-in user's borrowings (GET /api/borrowings/my)
exports.getMyBorrowings = async (req, res) => {
  try {
    const userId = req.user._id;

    // Automatically mark any past-due books as "overdue" first
    await borrowModel.updateMany(
      { user: userId, status: "borrowed", dueDate: { $lt: new Date() } },
      { status: "overdue" }
    );

    // Find all books borrowed by this user and show book details
    const myBorrowings = await borrowModel
      .find({ user: userId })
      .populate("book", "title author category");

    res.status(200).json({
      message: "Your borrowing records retrieved.",
      data: myBorrowings
    });

  } catch (err) {
    res.status(500).json({
      message: "An unexpected error occurred.",
      error: err.message
    });
  }
};


// 3. Return a book (PATCH /api/borrowings/:id/return)
exports.returnBook = async (req, res) => {
  try {
    const borrowId = req.params.id;

    // Step 1: Find the borrowing record
    const borrowing = await borrowModel.findById(borrowId);
    if (!borrowing) {
      return res.status(404).json({
        message: "Borrowing record not found."
      });
    }

    // Step 2: Check if it was already returned
    if (borrowing.status === "returned") {
      return res.status(400).json({
        message: "This book has already been returned."
      });
    }

    // Step 3: Update the borrowing record
    borrowing.returnedAt = new Date();
    borrowing.status = "returned";
    await borrowing.save();

    // Step 4: Increase availableCopies by 1
    const book = await bookModel.findById(borrowing.book);
    if (book) {
      book.availableCopies = book.availableCopies + 1;
      await book.save();
    }

    res.status(200).json({
      message: "Book returned successfully.",
      data: borrowing
    });

  } catch (err) {
    res.status(500).json({
      message: "An unexpected error occurred.",
      error: err.message
    });
  }
};


// 4. Get all borrowings (GET /api/borrowings) - Librarian/Admin only
exports.getAllBorrowings = async (req, res) => {
  try {
    // Update any overdue records across the whole library
    await borrowModel.updateMany(
      { status: "borrowed", dueDate: { $lt: new Date() } },
      { status: "overdue" }
    );

    const allBorrowings = await borrowModel
      .find()
      .populate("user", "firstName lastName email")
      .populate("book", "title author");

    res.status(200).json({
      message: "All borrowing records retrieved.",
      data: allBorrowings
    });

  } catch (err) {
    res.status(500).json({
      message: "An unexpected error occurred.",
      error: err.message
    });
  }
};





// Get only overdue borrowings (GET /api/borrowings/overdue) - Librarian/Admin
exports.getOverdueBorrowings = async (req, res) => {
  try {
    // First, mark any newly expired "borrowed" records as "overdue"
    await borrowModel.updateMany(
      { status: "borrowed", dueDate: { $lt: new Date() } },
      { status: "overdue" }
    );

    // Fetch only records with status "overdue"
    const overdueBooks = await borrowModel
      .find({ status: "overdue" })
      .populate("user", "firstName lastName email")
      .populate("book", "title author category");

    res.status(200).json({
      message: "Overdue borrowing records retrieved successfully.",
      count: overdueBooks.length,
      data: overdueBooks
    });
  } catch (err) {
    res.status(500).json({
      message: "Failed to retrieve overdue books.",
      error: err.message
    });
  }
};
