import React, { useEffect, useState } from "react";
import { bookService } from "../services/bookService";
import 'bootstrap/dist/css/bootstrap.min.css';

function Books() {
    const [books, setBooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        async function fetchBooks() {
            try {
                const response = await bookService.getAllBooks();
                setBooks(response.data); // assuming response.data is an array
            } catch (err) {
                setError(err.message || "Failed to fetch books");
            } finally {
                setLoading(false);
            }
        }

        fetchBooks();
    }, []);

    // Function to render star rating
    const renderStarRating = (rating) => {
        const stars = [];
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 !== 0;
        
        for (let i = 0; i < fullStars; i++) {
            stars.push(<span key={i} className="star-filled">★</span>);
        }
        
        if (hasHalfStar) {
            stars.push(<span key="half" className="star-half">☆</span>);
        }
        
        const emptyStars = 10- Math.ceil(rating);
        for (let i = 0; i < emptyStars; i++) {
            stars.push(<span key={`empty-${i}`} className="star-empty">☆</span>);
        }
        
        return stars;
    };

    // Function to truncate review text
    const truncateText = (text, maxLength = 120) => {
        if (!text) return "No review available...";
        return text.length > maxLength ? text.substring(0, maxLength) + "..." : text;
    };

    // Handle card click
    const handleCardClick = (bookId) => {
        window.location.href = `/books/${bookId}`;
    };

    if (loading) {
        return (
            <div className="Books">
                <div className="container">
                    <div className="loading-container">
                        <div className="loading-spinner"></div>
                        <div className="loading-text">Loading amazing books...</div>
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="Books">
                <div className="container">
                    <div className="error-container">
                        <div className="alert-icon">⚠️</div>
                        <h4>Oops! Something went wrong</h4>
                        <p>Error: {error}</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="Books">
            <div className="container">
                {/* Header Section */}
                <div className="books-header">
                    <div className="books-header-icon">
                        📚
                    </div>
                    <h1 className="books-header-title">Book Collection</h1>
                    <p className="books-header-subtitle">
                        Discover amazing stories and immerse yourself in wonderful adventures
                    </p>
                </div>

                {/* Books Grid */}
                {books.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-state-icon">📖</div>
                        <h3 className="empty-state-title">No Books Available</h3>
                        <p className="empty-state-text">Check back later for new additions to our collection!</p>
                    </div>
                ) : (
                    <div className="row">
                        {books.map((book, index) => (
                            <div key={book.id} className="col-lg-4 col-md-6 col-sm-12 mb-4">
                                <div 
                                    className="book-card"
                                    onClick={() => handleCardClick(book.id)}
                                    style={{ animationDelay: `${index * 0.1}s` }}
                                >
                                    {/* Book Cover */}
                                    <div className="book-cover-container">
                                        <img 
                                            src={book.cover_url || '/placeholder-book.jpg'} 
                                            alt={`${book.title} cover`}
                                            className="book-cover"
                                            onError={(e) => {
                                                e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjMwMCIgdmlld0JveD0iMCAwIDIwMCAzMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIyMDAiIGhlaWdodD0iMzAwIiBmaWxsPSIjZjhmOWZhIi8+CjxwYXRoIGQ9Ik0xMDAgMTUwYzAgMjcuNjE0LTIyLjM4NiA1MC01MCA1MHMtNTAtMjIuMzg2LTUwLTUwIDIyLjM4Ni01MCA1MC01MCA1MCAyMi4zODYgNTAgNTB6IiBmaWxsPSIjZGRkZGRkIi8+CjwvHN2Zz4K';
                                            }}
                                        />
                                        <div className="book-overlay">
                                            <div className="book-overlay-content">
                                                <span className="view-details">View Details</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Book Content */}
                                    <div className="book-card-body">
                                        <h5 className="book-title">{book.title}</h5>
                                        
                                        <div className="book-author">
                                            <span className="author-icon">✍️</span>
                                            {book.author_name}
                                        </div>

                                        {/* Rating */}
                                        <div className="book-rating">
                                            <div className="stars">
                                                {renderStarRating(book.rating || 4.2)}
                                            </div>
                                            <span className="rating-text">
                                                ({(book.rating || 4.2).toFixed(1)})
                                            </span>
                                        </div>

                                        {/* Review Preview */}
                                        <div className="book-review-preview">
                                            <p className="review-text">
                                                {truncateText(book.reviews)}
                                            </p>
                                        </div>

                                        {/* Additional Info */}
                                        <div className="book-meta">
                                            <span className="isbn-badge">
                                                ISBN: {book.isbn}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export default Books;