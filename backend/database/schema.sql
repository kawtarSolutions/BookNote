-- Create the books table
CREATE TABLE books(
	id SERIAL PRIMARY KEY,
	title VARCHAR(255) NOT NULL,
	author_id INTEGER REFERENCES authors(id),
	isbn VARCHAR(255) UNIQUE,
	cover_url VARCHAR(500),	
)

CREATE TABLE authors(
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL
)

CREATE TABLE reviews (
    id SERIAL PRIMARY KEY,
    book_id INTEGER REFERENCES books(id),
    rating INTEGER CHECK (rating >= 1 AND rating <= 10),
    notes TEXT,
    date_read DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)
-- Add indexes for better sorting performance
CREATE INDEX idx_books_rating ON reviews(rating DESC);
CREATE INDEX idx_books_date_read ON reviews(date_read DESC);
CREATE INDEX idx_books_id ON books(book_id);