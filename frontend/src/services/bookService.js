import api from './api';

export const bookService = {
    // Stats
    getReadingStats: () => api.get('/stats'),
    
    // Books
    getAllBooks: () => api.get('/books'), //Library anchor 
    getBookById: (id) => api.get(`/books/${id}`),//library anchor
    createNewBook: (bookData) => api.post('/books', bookData),//library anchor
    updateBook: (bookId, bookData) => api.put(`/books/${bookId}`, bookData),//library anchor
    deleteBook: (bookId) => api.delete(`/books/${bookId}`),//library anchor
    searchBooks: (query) => api.get(`/books/search?q=${query}`),
    
    // Authors  
    getAllAuthors: () => api.get('/authors'), // Authors anchor
    getAuthorById: (authorId) => api.get(`/authors/${authorId}`),
    getBooksByAuthor: (authorId) => api.get(`/authors/${authorId}/books`),
    
    // Reviews
    getBookReviews: (bookId) => api.get(`/books/${bookId}/reviews`), //Book detail (anchor in each card of book library)
    createReview: (reviewData) => api.post('/reviews', reviewData), //Reviews anchor
    updateReview: (reviewId, reviewData) => api.put(`/reviews/${reviewId}`, reviewData), //Reviews anchor
    deleteReview: (reviewId) => api.delete(`/reviews/${reviewId}`), //Reviews anchor
};