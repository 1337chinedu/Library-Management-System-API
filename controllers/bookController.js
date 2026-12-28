const bookModel = require("../models/bookModel");
const cloudinary = require("../config/cloudinary");

// Helper function to upload a file buffer to Cloudinary
const uploadToCloudinary = (fileBuffer) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: "library_books" },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    stream.end(fileBuffer);
  });
};

// 1. Add a book (POST /api/books) - Librarian/Admin
exports.createBook = async (req, res) => {
  try {
    const { title, author, category, totalCopies } = req.body;

    if (!title || !author || !category || totalCopies === undefined) {
      return res.status(400).json({
        message: "Title, author, category, and totalCopies are required.",
      });
    }

    let coverImage = { url: "", publicId: "" };

    // If an image file was uploaded in Postman, send it to Cloudinary
    if (req.file) {
      const result = await uploadToCloudinary(req.file.buffer);
      coverImage = {
        url: result.secure_url,
        publicId: result.public_id,
      };
    }

    const newBook = await bookModel.create({
      title: title.trim(),
      author: author.trim(),
      category: category.trim(),
      totalCopies: Number(totalCopies),
      availableCopies: Number(totalCopies), // Starts equal to totalCopies
      coverImage,
    });

    res.status(201).json({
      message: "Book created successfully.",
      data: newBook,
    });
  } catch (err) {
    res.status(500).json({ message: "Failed to create book", error: err.message });
  }
};

// 2. Get all books (GET /api/books) - Public
exports.getAllBooks = async (req, res) => {
  try {
    const { search, category } = req.query;
    let filter = {};

    if (category) {
      filter.category = { $regex: category, $options: "i" };
    }

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { author: { $regex: search, $options: "i" } },
      ];
    }

    const books = await bookModel.find(filter).sort({ createdAt: -1 });

    res.status(200).json({
      message: "Books retrieved successfully.",
      count: books.length,
      data: books,
    });
  } catch (err) {
    res.status(500).json({ message: "Failed to retrieve books", error: err.message });
  }
};

// 3. Get one book (GET /api/books/:id) - Public
exports.getOneBook = async (req, res) => {
  try {
    const book = await bookModel.findById(req.params.id);

    if (!book) {
      return res.status(404).json({ message: "Book not found." });
    }

    res.status(200).json({
      message: "Book retrieved successfully.",
      data: book,
    });
  } catch (err) {
    res.status(500).json({ message: "Failed to retrieve book", error: err.message });
  }
};

// 4. Update a book (PATCH /api/books/:id) - Librarian/Admin
exports.updateBook = async (req, res) => {
  try {
    const book = await bookModel.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ message: "Book not found." });
    }

    // Safely recalculate availableCopies if totalCopies changes
    if (req.body.totalCopies !== undefined) {
      const newTotal = Number(req.body.totalCopies);
      const borrowedCount = book.totalCopies - book.availableCopies;

      if (newTotal < borrowedCount) {
        return res.status(400).json({
          message: `Cannot reduce totalCopies below ${borrowedCount} because those copies are currently borrowed.`,
        });
      }

      req.body.availableCopies = newTotal - borrowedCount;
    }

    // If a new cover image is uploaded, delete the old one from Cloudinary first
    if (req.file) {
      if (book.coverImage && book.coverImage.publicId) {
        await cloudinary.uploader.destroy(book.coverImage.publicId);
      }
      const result = await uploadToCloudinary(req.file.buffer);
      req.body.coverImage = {
        url: result.secure_url,
        publicId: result.public_id,
      };
    }

    const updatedBook = await bookModel.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.status(200).json({
      message: "Book updated successfully.",
      data: updatedBook,
    });
  } catch (err) {
    res.status(500).json({ message: "Failed to update book", error: err.message });
  }
};

// 5. Delete a book (DELETE /api/books/:id) - Librarian/Admin
exports.deleteBook = async (req, res) => {
  try {
    const book = await bookModel.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ message: "Book not found." });
    }

    // Prevent deleting if copies are still borrowed
    if (book.availableCopies < book.totalCopies) {
      return res.status(400).json({
        message: "Cannot delete book while some copies are still borrowed.",
      });
    }

    // Delete cover image from Cloudinary if one exists
    if (book.coverImage && book.coverImage.publicId) {
      await cloudinary.uploader.destroy(book.coverImage.publicId);
    }

    await bookModel.findByIdAndDelete(req.params.id);

    res.status(200).json({ message: "Book deleted successfully." });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete book", error: err.message });
  }
};
