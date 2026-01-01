import React, { useState } from "react";
import { bookService } from "../services/bookService";
import "bootstrap/dist/css/bootstrap.min.css";
import { useNavigate } from "react-router-dom";

function AddBook() {
  const [bookData, setBookData] = useState({
    title: "",
    authorName: "",
    rating: "",
    review: "",
    isbn: "",
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);

  const navigate = useNavigate();

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setBookData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Validation logic (NO layout impact)
  const validateForm = () => {
    const lettersOnly = /^[A-Za-z\s]+$/;
    const isbnRegex = /^(?:\d{10}|\d{13})$/;

    // Required fields
    for (let key in bookData) {
      if (!bookData[key].toString().trim()) {
        return "All fields are required.";
      }
    }

    if (!lettersOnly.test(bookData.title)) {
      return "Book title must contain letters only.";
    }

    if (!lettersOnly.test(bookData.authorName)) {
      return "Author name must contain letters only.";
    }

    if (!isbnRegex.test(bookData.isbn)) {
      return "ISBN must be exactly 10 or 13 digits.";
    }

    const rating = Number(bookData.rating);
    if (isNaN(rating) || rating < 0 || rating > 5) {
      return "Rating must be a number between 0 and 5.";
    }

    return null;
  };

  // Handle submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);

    try {
      const response = await bookService.createNewBook(bookData);
      console.log("Book created:", response.data);

      setSuccess(true);

      setBookData({
        title: "",
        authorName: "",
        rating: "",
        review: "",
        isbn: "",
      });

      navigate("/");
    } catch (err) {
      setError(err.message || "Failed to create book");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="AddBook">
      <div className="container py-5">
        <div className="row justify-content-center">
          <div className="col-lg-6 col-md-8">

            {/* Header Section */}
            <div className="text-center mb-4">
              <div className="book-header-icon">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"
                    stroke="rgb(134, 167, 136)"
                    strokeWidth="2"
                  />
                  <path
                    d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"
                    stroke="rgb(134, 167, 136)"
                    strokeWidth="2"
                  />
                </svg>
              </div>

              <h1 className="display-6 fw-bold book-header-title">
                Add Your New Book
              </h1>
              <p className="lead book-header-subtitle">
                Share your reading experience with us
              </p>
            </div>

            <div className="card form-card">

              {/* Success Message */}
              {success && (
                <div className="alert-success-custom" role="alert">
                  <div className="d-flex align-items-center">
                    <span className="alert-icon">✓</span>
                    <span className="fw-semibold">
                      Book added successfully!
                    </span>
                  </div>
                </div>
              )}

              {/* Error Message */}
              {error && (
                <div className="alert-error-custom" role="alert">
                  <div className="d-flex align-items-center">
                    <span className="alert-icon">⚠</span>
                    <span className="fw-semibold">
                      Error: {error}
                    </span>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit}>
                {/* Title */}
                <div className="mb-4">
                  <label htmlFor="title" className="form-label">
                    <span>Book Title</span>
                  </label>
                  <input
                    type="text"
                    className="form-control form-control-lg"
                    id="title"
                    name="title"
                    value={bookData.title}
                    onChange={handleChange}
                    placeholder="Enter the book title..."
                    required
                  />
                </div>

                {/* Author */}
                <div className="mb-4">
                  <label htmlFor="authorName" className="form-label">
                    <span>Author</span>
                  </label>
                  <input
                    type="text"
                    className="form-control form-control-lg"
                    id="author"
                    name="authorName"
                    value={bookData.authorName}
                    onChange={handleChange}
                    placeholder="Enter the author's name..."
                    required
                  />
                </div>

                {/* Rating & ISBN */}
                <div className="row form-row">
                  <div className="col-md-6">
                    <label htmlFor="rating" className="form-label">
                      <span>Rating (0–5)</span>
                    </label>
                    <input
                      type="number"
                      className="form-control form-control-lg"
                      id="rating"
                      name="rating"
                      min="0"
                      max="5"
                      step="0.1"
                      value={bookData.rating}
                      onChange={handleChange}
                      placeholder="Rate 0–5"
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <label htmlFor="isbn" className="form-label">
                      <span>ISBN</span>
                    </label>
                    <input
                      type="text"
                      className="form-control form-control-lg"
                      id="isbn"
                      name="isbn"
                      value={bookData.isbn}
                      onChange={handleChange}
                      placeholder="Enter ISBN..."
                      required
                    />
                  </div>
                </div>

                {/* Review */}
                <div className="mb-4">
                  <label htmlFor="review" className="form-label">
                    <span>Your Review</span>
                  </label>
                  <textarea
                    className="form-control"
                    id="review"
                    name="review"
                    rows="4"
                    value={bookData.review}
                    onChange={handleChange}
                    placeholder="Share your thoughts about this book..."
                    required
                  />
                </div>

                {/* Submit */}
                <div className="d-grid">
                  <button
                    type="submit"
                    className="btn btn-lg form-submit"
                    disabled={loading}
                  >
                    {loading ? (
                      <span className="d-flex align-items-center justify-content-center">
                        <span
                          className="spinner-border spinner-border-sm loading-spinner"
                          role="status"
                        ></span>
                        Adding Book...
                      </span>
                    ) : (
                      <span className="d-flex align-items-center justify-content-center">
                        Add Book
                      </span>
                    )}
                  </button>
                </div>
              </form>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AddBook;
