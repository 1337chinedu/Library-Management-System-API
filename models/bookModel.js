const mongoose = require("mongoose")

const bookSchema = mongoose.Schema({
  title: { type: String, required: true },
  author: { type: String, required: true },
  category: { type: String, required: true },
  totalCopies: { type: Number, required: true, min: 1},
  availableCopies: { type: Number, required: true, min: 0 },
  coverImage: {url: { type: String, default: "" }, publicId: { type: String, default: "" }},
}, { timestamps: true });

const bookModel = mongoose.model("Book", bookSchema)

module.exports = bookModel;