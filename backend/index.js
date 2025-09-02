import express from "express";
import bodyParser from "body-parser";
import pg from "pg";
import cors from "cors";
import env from "dotenv";
import axios from "axios";

env.config();

const app = express();
const port = process.env.APP_PORT || 3001; // Added fallback port

const db = new pg.Client({
  user: process.env.PG_USER,
  host: process.env.PG_HOST,
  database: process.env.PG_DATABASE,
  password: process.env.PG_PASSWORD,
  port: process.env.PG_PORT,
});

db.connect()
.then(() => console.log("Connected to PostgreSQL database"))
.catch(err => {
  console.log("Database connection error:", err);
  process.exit(1);
});

app.use(cors());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static("public"));

//Get all books with reviews
async function getAllBooksWithReviews() {
  try {
    const result = await db.query(`
      SELECT
        books.id AS book_id,
        books.title,
        books.isbn,
        books.cover_url,
        authors.name AS author_name,
        reviews.id AS review_id,
        reviews.rating,
        reviews.notes,
        reviews.created_at,
        reviews.updated_at
      FROM books
      JOIN authors ON books.author_id = authors.id
      LEFT JOIN reviews ON books.id = reviews.book_id
      ORDER BY books.id, reviews.created_at DESC
    `);

    const booksMap = new Map();

    result.rows.forEach(row => {
      const bookId = row.book_id;

      if(!booksMap.has(bookId)) {
        booksMap.set(bookId, {
          id: bookId,
          title: row.title,
          isbn: row.isbn,
          cover_url: row.cover_url,
          author_name: row.author_name,
          reviews: row.notes
        });
      }
    });

    return Array.from(booksMap.values());
  } catch (err) {
    console.error("Error fetching books with reviews:", err);
    throw err;
  }
}

//Get book by ID
async function getBookById(id) {
  try {
    if (isNaN(id)) throw new Error("Invalid book ID");

    const result = await db.query(
      `
      SELECT
        books.id AS book_id,
        books.title,
        books.isbn,
        books.cover_url,
        authors.name AS author_name,
        reviews.id AS review_id,
        reviews.rating,
        reviews.notes,
        reviews.created_at,
        reviews.updated_at
      FROM books
      JOIN authors ON books.author_id = authors.id
      LEFT JOIN reviews ON books.id = reviews.book_id
      WHERE books.id = $1
      `,
      [id]
    );

    if (result.rows.length === 0) {
      return null;
    }
    const book = {
      id: result.rows[0].book_id,
      title: result.rows[0].title,
      isbn: result.rows[0].isbn,
      cover_url: result.rows[0].cover_url,
      author_name: result.rows[0].author_name,
      reviews: result.rows[0].notes,
      rating: result.rows[0].rating,
      review_id: result.rows[0].review_id
    };

    return book
  } catch (err) {
    console.error("Database query error:", err);
    throw err;
  }
}

//Get book cover using the covers API
async function getBookCover(isbn) {
  try {
    const url = `https://covers.openlibrary.org/b/isbn/${isbn}-M.jpg`;
    const response = await axios.head(url);
    return response.status === 200 ? url : null;
   } catch (error) {
    console.error("Error fetching book cover:", error.message);
    return null;
  }
}

//Create book, author, and review
async function createBookWithAuthor(title, authorName, isbn, rating, review) {
  try {
    // 1. Check if author already exists
    let result = await db.query(`SELECT id FROM authors WHERE name = $1`, [authorName]);

    let author_id;
    if (result.rows.length > 0) {
      author_id = result.rows[0].id;
    } else {
      // 2. Insert author if not exists - FIXED: Added RETURNING clause
      const authorResult = await db.query(
        `INSERT INTO authors (name) VALUES ($1) RETURNING id`, 
        [authorName]
      );
      author_id = authorResult.rows[0].id;
    }

    // 3. Get book cover 
    const coverURL = await getBookCover(isbn);

    // 4. Insert book - FIXED: Removed extra parenthesis
    const bookResult = await db.query(
      `INSERT INTO books (title, author_id, isbn, cover_url) VALUES ($1, $2, $3, $4) RETURNING id`,
      [title, author_id, isbn, coverURL]
    );

    const book_id = bookResult.rows[0].id;

    // 5. Insert review
    await db.query(
      `INSERT INTO reviews (book_id, rating, notes) VALUES ($1, $2, $3)`,
      [book_id, rating, review]
    );
    
    console.log("Book successfully created.");
    return book_id;
  } catch (err) {
    console.error("Error creating book with author:", err);
    throw err;
  }
}

//Update review
async function updateReview(reviewId, notes, rating) {
  try {
    const result = await db.query(
      `UPDATE reviews 
       SET notes = $1, rating = $2, updated_at = CURRENT_TIMESTAMP
       WHERE id = $3 
       RETURNING *`,
      [notes, rating, reviewId]
    );
    return result.rows[0];
  } catch(err) {
    console.error("Error updating review:", err);
    throw err;
  }
}

//Delete review 
async function deleteReview(reviewId) {
  try {
    const result = await db.query(
      `DELETE FROM reviews WHERE id = $1 RETURNING *`, 
      [reviewId]
    );
    return result.rows[0];
  } catch (err) {
    console.error("Error deleting review:", err); 
    throw err;
  }
}

// Delete book
async function deleteBook(bookId) {
  try {
    // 1. Get the author_id before deleting the book
    const authorResult = await db.query(
      `SELECT author_id FROM books WHERE id = $1`,
      [bookId]
    );

    if (authorResult.rows.length === 0) {
      throw new Error("Book not found.");
    }

    const authorId = authorResult.rows[0].author_id;

    // 2. Delete related reviews
    await db.query(
      `DELETE FROM reviews WHERE book_id = $1`,
      [bookId]
    );

    // 3. Delete the book
    const bookResult = await db.query(
      `DELETE FROM books WHERE id = $1 RETURNING *`,
      [bookId]
    );

    // 4. Check if the author has any other books
    const otherBooks = await db.query(
      `SELECT * FROM books WHERE author_id = $1`,
      [authorId]
    );

    if (otherBooks.rows.length === 0) {
      // 5. Delete the author only if they have no other books
      await db.query(
        `DELETE FROM authors WHERE id = $1`,
        [authorId]
      );
    }

    return bookResult.rows[0];
  } catch (err) {
    console.error("Error deleting book:", err);
    throw err;
  }
}


//Get All authors
async function getAllAuthors() {
  try {
    const result = await db.query(
      `SELECT id, name FROM authors ORDER BY name`
    );
    return result.rows;
  } catch(err) {
    console.error("Error fetching authors:", err);
    throw err;
  }
}

//Get author by ID
async function getAuthorById(authorId) {
  try {
    const result = await db.query(
      `SELECT name FROM authors WHERE id = $1`
      [authorId]
    );
    return result.rows[0];
  } catch(err) {
    console.error("Error fetching author's name:", err);
    throw err;
  }
}

//Get reading stats
async function getReadingStats() {
  try {
    const result = await db.query(
      `SELECT
      COUNT(DISTINCT books.id) AS total_books,
      COUNT(reviews.id) AS total_reviews,
      ROUND(AVG(reviews.rating)::numeric, 2) AS average_rating
      FROM books
      LEFT JOIN reviews ON books.id = reviews.book_id
    `);
    return result.rows[0];
  } catch(err) {
    console.error("Error Fetching reading stats:", err);
    throw err;
  }
}

async function addReview(bookId, rating, notes) {
  try {
      const result = await db.query(
      `INSERT INTO reviews (book_id, rating, notes) VALUES ($1, $2, $3) RETURNING *`,
      [bookId, rating, notes]
    );
    return result.rows[0];
  } catch(err) {
    console.error("Error adding review:", err);
    throw err;
  }
}

async function getBooksByAuthor(authorId) {
  try {
    const result = await db.query(
      `Select books.*, authors.name as author_name 
      FROM books
      JOIN authors ON books.author_id = authors.id
      WHERE authors.id = $1
      `,[authorId]);
      return result.rows;
  } catch(err) {
    console.error("Error getting books by author:", err);
    throw err;
  }
}

//REST API ENDPOINTS 

//Get reading stats
app.get("/api/stats", async (req, res) => {
  try {
    const stats = await getReadingStats();
    res.json(stats);
  } catch(err) {
    res.status(500).json({error: "Error fetching reading stats"});
  }
});

//Get all authors
app.get("/api/authors", async (req, res) => {
  try {
    const authors = await getAllAuthors(); // FIXED: function name
    res.json(authors);
  } catch(err) {
    res.status(500).json({error: "Error fetching authors"}); // FIXED: typo "errpr"
  }
});

// Get author by Id
app.get("/api/authors/:id", async (req, res) => {
  try {
    const authorId = parseInt(req.params.id);
    
    if (isNaN(authorId)) {
      return res.status(400).json({ error: "Invalid author ID" });
    }

    const authorName = await getAuthorById(authorId);
    res.json(authorName);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch author" });
  }
});

//Get books by authors
app.get("/api/authors/:id/books", async (req, res) => {
  try {
    const authorId = parseInt(req.params.id);
    
    if(isNaN(authorId)) {
      return res.status(400).json({ error: "Invalid author ID" });
    }
    
    const booksByAuthor = await getBooksByAuthor(authorId);
    res.json(booksByAuthor);
  } catch(err) {
    res.status(500).json({ error: "Failed to fetch books by this author" });
  }


});

//Get all books
app.get("/api/books", async (req, res) => {
  try {
    const books = await getAllBooksWithReviews();
    res.json(books);
  } catch(err) {
    res.status(500).json({error: "Failed to fetch books"});
  }
});

//Get book by ID
app.get("/api/books/:id", async (req, res) => {
  try {
    const bookId = parseInt(req.params.id);
    if(isNaN(bookId)) {
      return res.status(400).json({error: "Invalid book ID"}); // FIXED: status code
    }

    const book = await getBookById(bookId);
    if(!book) {
      return res.status(404).json({error: "Book not found"}); // FIXED: added return and status code
    }

    res.json(book);
  } catch(err) {
    res.status(500).json({error: "Failed to fetch book by id"});
  }
});

//Search for a book
app.get("/api/books/search", async (req, res) => {
  const query = req.query.q;
  try {
    const result = await db.query(
      `SELECT books.*, authors.name as author_name FROM books
       JOIN authors ON books.author_id = authors.id
       WHERE books.title ILIKE $1`,
      [`%${query}%`]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: "Search failed" });
  }
});


//Create a new book
app.post("/api/books", async (req, res) => {
  try {
    const {title, authorName, isbn, rating, review} = req.body;

    if(!title || !authorName || !isbn || !rating) {
      return res.status(400).json({error: "Missing required fields: title, authorName, isbn and rating"});
    }

    if(rating < 1 || rating > 10) {
      return res.status(400).json({error: "Rating must be between 1 and 10"});
    }

    const bookId = await createBookWithAuthor(title, authorName, isbn, rating, review);
    res.status(201).json({message: "Book added successfully", bookId: bookId}); // Added status code and bookId
  } catch(err) {
    res.status(500).json({error: "Error creating book"});
  }
});

//Add a review
app.post("/api/reviews", async(req, res) => {
  try {
    const {bookId, rating, notes} = req.body;

    if (!bookId || !rating || !notes) {
      return res.status(400).json({ error: "Missing required fields: book_id, rating" });
    }

    if(isNaN(bookId)) {
      return res.status(400).json({error: "Invalid book ID"}); 
    }

    if(rating && (rating < 1 || rating > 10)) { 
      return res.status(400).json({error: "Rating must be between 1 and 10"});
    }

    const addedReview = await addReview(bookId, rating, notes);
    if(!addedReview) {
      return res.status(404).json({error: "Error adding review"}); 
    }

    res.json({
      message: "Review added successfully",
      review: addedReview
    });
  } catch(err) {
    res.status(500).json({ error: "Failed to add review" });
  }

}
);

app.put("/api/reviews/:id", async (req, res) => {
  try {
    const reviewId = parseInt(req.params.id); 
    const {notes, rating} = req.body;

    if(isNaN(reviewId)) {
      return res.status(400).json({error: "Invalid review ID"}); 
    }

    if(rating && (rating < 1 || rating > 10)) { 
      return res.status(400).json({error: "Rating must be between 1 and 10"});
    }

    const updatedReview = await updateReview(reviewId, notes, rating);
    if(!updatedReview) {
      return res.status(404).json({error: "Review not found"}); 
    }

    res.json({
      message: "Review updated successfully",
      review: updatedReview
    });
  } catch(err) {
    res.status(500).json({error: "Failed to update review"});
  }
});

//Update book
// ADD THIS:
app.put("/api/books/:id", async (req, res) => {
  try {
    const bookId = parseInt(req.params.id);
    const { title, author_name, isbn } = req.body;
    
    if (isNaN(bookId)) {
      return res.status(400).json({ error: "Invalid book ID" });
    }
    
    // You'll need to handle author updates too - this is simplified
    const result = await db.query(
      `UPDATE books SET title = $1, isbn = $2, updated_at = CURRENT_TIMESTAMP 
       WHERE id = $3 RETURNING *`,
      [title, isbn, bookId]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Book not found" });
    }
    
    res.json({
      message: "Book updated successfully",
      book: result.rows[0]
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to update book" });
  }
});

//Delete a review
app.delete("/api/reviews/:id", async (req, res) => {
  try {
    const reviewId = parseInt(req.params.id);

    if(isNaN(reviewId)) {
      return res.status(400).json({error: "Invalid review ID"});
    }

    const deletedReview = await deleteReview(reviewId);
    if(!deletedReview) {
      return res.status(404).json({error: "Review not found"}); 
    }
    res.json({message: "Review deleted successfully"});
  } catch(err) {
    res.status(500).json({error: "Failed to delete review"});
  }
});

//Deleted book
app.delete("/api/books/:id", async(req, res) => {
  try {
    const bookId = req.params.id;
    
    if(isNaN(bookId)) {
      return res.status(400).json({error: "Invalid book ID"});
    }

    const deletedBook = await deleteBook(bookId);
    if(!deletedBook) {
      return res.status(404).json({error: "Book not found"}); 
    }
    res.json({message: "Book deleted successfully"});
    } catch(err) {
    res.status(500).json({error: "Failed to delete book"});
  }
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: "Endpoint not found" });
});

app.listen(port, () => {
  console.log("Server running on http://localhost:" + port);
  console.log("API endpoints available at http://localhost:" + port + "/api/");
});
