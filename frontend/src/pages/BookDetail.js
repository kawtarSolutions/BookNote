import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { bookService } from "../services/bookService";
import 'bootstrap/dist/css/bootstrap.min.css';

// Material UI Icons (you'll need to install @mui/icons-material)
// npm install @mui/icons-material @mui/material @emotion/react @emotion/styled
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import StarIcon from '@mui/icons-material/Star';
import StarBorderIcon from '@mui/icons-material/StarBorder';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import PersonIcon from '@mui/icons-material/Person';
import BookIcon from '@mui/icons-material/Book';
import ReviewsIcon from '@mui/icons-material/Reviews';

function BookDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [book, setBook] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isEditing, setIsEditing] = useState(false);
    const [editedReview, setEditedReview] = useState('');

    useEffect(() => {
        async function fetchBookDetail() {
            try {
                const response = await bookService.getBookById(id);
                setBook(response.data);
            } catch (err) {
                setError(err.message || "Failed to fetch book details");
            } finally {
                setLoading(false);
            }
        }

        if (id) {
            fetchBookDetail();
        }
    }, [id]);

    // Function to render star rating
    const renderStarRating = (rating) => {
        const stars = [];
        const fullStars = Math.floor(rating);
        
        for (let i = 0; i < fullStars; i++) {
            stars.push(<StarIcon key={i} className="star-filled" />);
        }
        
        const emptyStars = 10- fullStars;
        for (let i = 0; i < emptyStars; i++) {
            stars.push(<StarBorderIcon key={`empty-${i}`} className="star-empty" />);
        }
        
        return stars;
    };

    // Format date
    const formatDate = (dateString) => {
        if (!dateString) return "Not specified";
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    // Enhanced delete function - deletes book regardless of review existence
    const handleDeleteReview = async (reviewId, bookId) => {
        console.log('=== DELETE DEBUG INFO ===');
        console.log('Review ID:', reviewId);
        console.log('Book ID:', bookId);
        console.log('Full book object:', book);
        console.log('========================');
        
        // Validate that we have the book ID (required)
        if (!bookId) {
            alert('Cannot delete: Missing book ID');
            return;
        }
        
        if (window.confirm('Are you sure you want to delete this book? This action cannot be undone.')) {
            try {
                console.log('Starting deletion process...');
                
                // Delete review first (only if review exists)
                if (reviewId) {
                    try {
                        console.log('Deleting review with ID:', reviewId);
                        await bookService.deleteReview(reviewId);
                        console.log('✓ Review deleted successfully');
                    } catch (reviewError) {
                        console.warn('⚠️ Review deletion failed, but continuing with book deletion:', reviewError);
                    }
                } else {
                    console.log('No review ID found, skipping review deletion');
                }
                
                // Always delete the book
                console.log('Deleting book with ID:', bookId);
                await bookService.deleteBook(bookId);
                console.log('✓ Book deleted successfully');
                
                console.log('Book deletion completed, navigating to /books');
                navigate('/books');
                
            } catch (error) {
                console.error('❌ Error during book deletion:', error);
                console.error('Error details:', {
                    message: error.message,
                    status: error.status,
                    response: error.response?.data
                });
                
                // Show user-friendly error message
                alert(`Failed to delete book: ${error.message || 'Unknown error occurred'}`);
            }
        }
    };

    // Handle update review
    const handleUpdateReview = () => {
        setIsEditing(true);
        setEditedReview(book.reviews || ''); // Pre-fill with current review or empty string
        console.log('Editing review for book:', id);
    };

    // Add function to handle saving the updated review
    const handleSaveReview = async () => {
        try {
            console.log('Saving updated review:', editedReview);
            
            // Call your updateReview service with the review ID and new content
            await bookService.updateReview(book.review_id, { 
                review: editedReview,
                // Add any other fields your API expects
            });
            
            // Update the local book state to reflect the changes
            setBook(prevBook => ({
                ...prevBook,
                reviews: editedReview
            }));
            
            // Exit editing mode
            setIsEditing(false);
            console.log('Review updated successfully');
            
        } catch (error) {
            console.error('Error updating review:', error);
            alert('Failed to update review: ' + (error.message || 'Unknown error'));
        }
    };

    // Add function to cancel editing
    const handleCancelEdit = () => {
        setIsEditing(false);
        setEditedReview(''); // Clear the edited content
    };

    if (loading) {
        return (
            <div className="BookDetail">
                <div className="container">
                    <div className="loading-container">
                        <div className="loading-spinner"></div>
                        <div className="loading-text">Loading book details...</div>
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="BookDetail">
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

    if (!book) {
        return (
            <div className="BookDetail">
                <div className="container">
                    <div className="empty-state">
                        <div className="empty-state-icon">📖</div>
                        <h3 className="empty-state-title">Book Not Found</h3>
                        <p className="empty-state-text">The book you're looking for doesn't exist.</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="BookDetail">
            <div className="container">
                {/* Header Section */}
                <div className="book-detail-header">
                    <div className="book-detail-header-icon">
                        <BookIcon className="header-icon" />
                    </div>
                    <h1 className="book-detail-header-title">Book Details</h1>
                    <p className="book-detail-header-subtitle">
                        Dive deep into this amazing story
                    </p>
                </div>

                {/* Main Book Detail Card */}
                <div className="book-detail-card">
                    <div className="row">
                        {/* Book Cover Section */}
                        <div className="col-lg-4 col-md-5">
                            <div className="book-cover-section">
                                <img 
                                    src={book.cover_url || '/placeholder-book.jpg'} 
                                    alt={`${book.title} cover`}
                                    className="book-detail-cover"
                                    onError={(e) => {
                                        e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjMwMCIgdmlld0JveD0iMCAwIDIwMCAzMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIyMDAiIGhlaWdodD0iMzAwIiBmaWxsPSIjZjhmOWZhIi8+CjxwYXRoIGQ9Ik0xMDAgMTUwYzAgMjcuNjE0LTIyLjM4NiA1MC01MCA1MHMtNTAtMjIuMzg2LTUwLTUwIDIyLjM4Ni01MCA1MC01MCA1MCAyMi4zODYgNTAgNTB6IiBmaWxsPSIjZGRkZGRkIi8+PC9zdmc+';
                                    }}
                                />
                            </div>
                        </div>

                        {/* Book Information Section */}
                        <div className="col-lg-8 col-md-7">
                            <div className="book-info-section">
                                {/* Title */}
                                <h2 className="book-detail-title">{book.title}</h2>

                                {/* Author */}
                                <div className="book-detail-author">
                                    <PersonIcon className="info-icon" />
                                    <span className="info-label">Author:</span>
                                    <span className="info-value">{book.author_name}</span>
                                </div>

                                {/* Rating */}
                                <div className="book-detail-rating">
                                    <div className="rating-stars">
                                        {renderStarRating(book.rating)}
                                    </div>
                                    <span className="rating-text">
                                        ({(book.rating)} out of 10)
                                    </span>
                                </div>

                                {/* ISBN */}
                                <div className="book-detail-isbn">
                                    <span className="isbn-badge">ISBN: {book.isbn}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Review Section */}
                    <div className="book-review-section">
                        <div className="review-header">
                            <div className="review-title">
                                <ReviewsIcon className="review-icon" />
                                <h3>My Review</h3>
                            </div>
                            <div className="review-actions">
                                {!isEditing ? (
                                    // Show Edit and Delete buttons when not editing
                                    <>
                                        <button 
                                            className="action-btn edit-btn"
                                            onClick={handleUpdateReview}
                                            title="Edit Review"
                                        >
                                            <EditIcon />
                                            <span>Edit</span>
                                        </button>
                                        <button 
                                            className="action-btn delete-btn"
                                            onClick={() => handleDeleteReview(book.review_id, book.id)}
                                            title="Delete Review and Book"
                                        >
                                            <DeleteIcon />
                                            <span>Delete</span>
                                        </button>
                                    </>
                                ) : (
                                    // Show Save and Cancel buttons when editing
                                    <>
                                        <button 
                                            className="action-btn save-btn"
                                            onClick={handleSaveReview}
                                            title="Save Review"
                                        >
                                            <span>Save</span>
                                        </button>
                                        <button 
                                            className="action-btn cancel-btn"
                                            onClick={handleCancelEdit}
                                            title="Cancel Edit"
                                        >
                                            <span>Cancel</span>
                                        </button>
                                    </>
                                )}
                            </div>
                        </div>
                        
                        <div className="review-content">
                            {!isEditing ? (
                                // Display mode - show the review text
                                <p className="review-text">
                                    {book.reviews || "No review available for this book yet."}
                                </p>
                            ) : (
                                // Edit mode - show textarea for editing
                                <textarea
                                    className="form-control review-textarea"
                                    value={editedReview}
                                    onChange={(e) => setEditedReview(e.target.value)}
                                    placeholder="Write your review here..."
                                    rows={6}
                                    style={{
                                        width: '100%',
                                        minHeight: '120px',
                                        resize: 'vertical',
                                        padding: '10px',
                                        border: '1px solid #ddd',
                                        borderRadius: '5px',
                                        fontSize: '14px'
                                    }}
                                />
                            )}
                        </div>
                    </div>
                </div>

                {/* Back Button */}
                <div className="back-button-section">
                    <button 
                        className="back-btn"
                        onClick={() => window.history.back()}
                    >
                        ← Back to Books
                    </button>
                </div>
            </div>
        </div>
    );
}

export default BookDetail;