import React, { useState } from "react";
import { bookService } from "../services/bookService";
import 'bootstrap/dist/css/bootstrap.min.css';

function AddBook() {
  // State to manage form data
  const [bookData, setBookData] = useState({
     title: '',
     authorName: '',
     rating: '',
     review: '',
      isbn: '',
  });

  // State for form submission status
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setBookData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    // STEP 1: Get all form data (already collected in bookData state)
    console.log('Collected form data:', bookData);

    try {
      // STEP 2: Submit the collected data to your function
      const response = await bookService.createNewBook(bookData);
      
      // Handle success
      setSuccess(true);
      console.log('Book created successfully:', response.data);
      
      // Reset form
      setBookData({
        title: '',
        authorName: '',
        rating: '',
        review: '',
        isbn: '',
      });

    } catch (err) {
      // Handle error
      setError(err.message || 'Failed to create book');
      console.error('Error creating book:', err);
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
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" stroke="rgb(134, 167, 136)" strokeWidth="2"/>
                  <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" stroke="rgb(134, 167, 136)" strokeWidth="2"/>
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
                    <span className="fw-semibold">Book added successfully!</span>
                  </div>
                </div>
              )}

              {/* Error Message */}
              {error && (
                <div className="alert-error-custom" role="alert">
                  <div className="d-flex align-items-center">
                    <span className="alert-icon">⚠</span>
                    <span className="fw-semibold">Error: {error}</span>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit}>
                {/* Title Field */}
                <div className="mb-4">
                  <label htmlFor="title" className="form-label">
                    <span className="label-icon">📖</span>
                    <span>Book Title</span>
                    <span className="required">*</span>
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

                {/* Author Field */}
                <div className="mb-4">
                  <label htmlFor="authorName" className="form-label">
                    <span className="label-icon">✍️</span>
                    <span>Author</span>
                    <span className="required">*</span>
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

                {/* Rating and ISBN Row */}
                <div className="row form-row">
                  <div className="col-md-6">
                    <label htmlFor="rating" className="form-label">
                      <span className="label-icon">⭐</span>
                      <span>Rating (1-10)</span>
                    </label>
                    <input
                      type="number"
                      className="form-control form-control-lg"
                      id="rating"
                      name="rating"
                      min="1"
                      max="10"
                      value={bookData.rating}
                      onChange={handleChange}
                      placeholder="Rate 1-10"
                    />
                  </div>
                  <div className="col-md-6">
                    <label htmlFor="isbn" className="form-label">
                      <span className="label-icon">🔢</span>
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
                    />
                  </div>
                </div>

                {/* Review Field */}
                <div className="mb-4">
                  <label htmlFor="review" className="form-label">
                    <span className="label-icon">📝</span>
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
                  ></textarea>
                </div>

                {/* Submit Button */}
                <div className="d-grid">
                  <button 
                    type="submit" 
                    className="btn btn-lg form-submit"
                    disabled={loading}
                  >
                    {loading ? (
                      <span className="d-flex align-items-center justify-content-center">
                        <span className="spinner-border spinner-border-sm loading-spinner" role="status"></span>
                        Adding Book...
                      </span>
                    ) : (
                      <span className="d-flex align-items-center justify-content-center">
                        <span className="btn-icon">📚</span>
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