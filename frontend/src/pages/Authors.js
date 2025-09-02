import React, { useEffect, useState } from "react";
import { bookService } from "../services/bookService";
import 'bootstrap/dist/css/bootstrap.min.css';

function Authors() {
    const [authors, setAuthors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        async function fetchAuthors() {
            try {
                const response = await bookService.getAllAuthors();
                console.log('Authors response:', response.data); // Debug log
                setAuthors(response.data);
            } catch (err) {
                setError(err.message || "Failed to fetch authors");
            } finally {
                setLoading(false);
            }
        }
        fetchAuthors();
    }, []);

    // Function to get initials from author name
    const getInitials = (name) => {
        return name
            .split(' ')
            .map(word => word.charAt(0))
            .join('')
            .toUpperCase()
            .slice(0, 2);
    };

    return (
        <div className="Authors">
            <div className="container py-5">
                {/* Header Section */}
                <div className="authors-header">
                    <div className="authors-header-icon">
                        <svg width="50" height="50" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" stroke="rgb(134, 167, 136)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                            <circle cx="12" cy="7" r="4" stroke="rgb(134, 167, 136)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                    </div>
                    <h1 className="authors-header-title">Our Authors</h1>
                    <p className="authors-header-subtitle">
                        Discover the brilliant minds behind your favorite books. Explore their works and find your next great read.
                    </p>
                </div>
                
                {/* Loading State */}
                {loading && (
                    <div className="loading-container">
                        <div className="loading-spinner"></div>
                        <p className="loading-text">Loading authors...</p>
                    </div>
                )}
                
                {/* Error State */}
                {error && (
                    <div className="error-container">
                        <svg width="40" height="40" fill="currentColor" viewBox="0 0 16 16" className="mb-2">
                            <path d="M8.982 1.566a1.13 1.13 0 0 0-1.96 0L.165 13.233c-.457.778.091 1.767.98 1.767h13.713c.889 0 1.438-.99.98-1.767L8.982 1.566zM8 5c.535 0 .954.462.9.995l-.35 3.507a.552.552 0 0 1-1.1 0L7.1 5.995A.905.905 0 0 1 8 5zm.002 6a1 1 0 1 1 0 2 1 1 0 0 1 0-2z"/>
                        </svg>
                        <h4>Oops! Something went wrong</h4>
                        <p>Error: {error}</p>
                    </div>
                )}
                
                {/* Authors Grid */}
                {authors && authors.length > 0 && (
                    <div className="row g-4">
                        {authors.map((author, index) => (
                            <div key={author.id || index} className="col-lg-4 col-md-6 col-sm-12">
                                <div className="author-card">
                                    <div className="author-card-body">
                                        {/* Author Avatar */}
                                        <div className="author-avatar">
                                            {getInitials(author.name || author.authorName || 'Unknown Author')}
                                        </div>
                                        
                                        {/* Author Name */}
                                        <h3 className="author-name">
                                            {author.name || author.authorName || 'Unknown Author'}
                                        </h3>
                                        
                                        {/* Book Count */}
                                        {author.bookCount && (
                                            <div className="author-book-count">
                                                📚 {author.bookCount} {author.bookCount === 1 ? 'Book' : 'Books'}
                                            </div>
                                        )}
                                        
                                        {/* Author Bio */}
                                        {author.bio && (
                                            <p className="author-bio">
                                                {author.bio.length > 120 ? author.bio.substring(0, 120) + '...' : author.bio}
                                            </p>
                                        )}
                                        
                                        {/* Author Stats */}
                                        {(author.averageRating || author.totalReviews || author.yearsActive) && (
                                            <div className="author-stats">
                                                {author.averageRating && (
                                                    <div className="author-stat">
                                                        <span className="author-stat-number">{author.averageRating}</span>
                                                        <span className="author-stat-label">Avg Rating</span>
                                                    </div>
                                                )}
                                                {author.totalReviews && (
                                                    <div className="author-stat">
                                                        <span className="author-stat-number">{author.totalReviews}</span>
                                                        <span className="author-stat-label">Reviews</span>
                                                    </div>
                                                )}
                                                {author.yearsActive && (
                                                    <div className="author-stat">
                                                        <span className="author-stat-number">{author.yearsActive}</span>
                                                        <span className="author-stat-label">Years Active</span>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
                
                {/* Empty State */}
                {authors && authors.length === 0 && !loading && (
                    <div className="empty-state">
                        <div className="empty-state-icon">📚</div>
                        <h3 className="empty-state-title">No Authors Found</h3>
                        <p className="empty-state-text">
                            Start building your library by adding some books!
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}

export default Authors;
