import React, { useEffect, useState } from "react";
import { bookService } from "../services/bookService";
import 'bootstrap/dist/css/bootstrap.min.css';
import LibraryBooksOutlinedIcon from '@mui/icons-material/LibraryBooksOutlined';
import ReviewsOutlinedIcon from '@mui/icons-material/ReviewsOutlined';
import GradeOutlinedIcon from '@mui/icons-material/GradeOutlined';
import AddCircleOutlineOutlinedIcon from '@mui/icons-material/AddCircleOutlineOutlined';

function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchStats() {
      try {
        const response = await bookService.getReadingStats();
        setStats(response.data);
       } catch (err) {
        setError(err.message || "Failed to fetch stats");
      } finally {
        setLoading(false);
      }
    }

    fetchStats();
  }, []);

  return (
    <div className="Dashboard">
     <div className="thin-white-line"></div>
      <div className="cover-container d-flex w-100 h-100 p-3 mx-auto flex-column">
        <main className="px-3">
          <h1 className="display-1 fw-bold mb-4 text-light">
            Remember What You Read
          </h1>
          <p className="lead fs-4 text-light">
            Keep track of the books you've finished, capture your thoughts, and build a personal library of insights. Your reading journey—organized, searchable, and always at your fingertips.
          </p>
          <p className="lead">
            <a href="/add-book" className="btn btn-lg btn-light fw-bold border-white bg-white pink">
               <AddCircleOutlineOutlinedIcon /> Add your book
            </a>
          </p>
      <div>
                 
      </div>
    {/* Display Reading Stats as Cards */}
    <div className="d-flex gap-3 mt-5">
      {loading && <p className="text-light">Loading stats...</p>}
      {error && <p className="text-danger">Error: {error}</p>}
      {stats && (
        <>
        <div className="stats w-100">
          <div className="stats-container d-flex flex-column flex-lg-row gap-3">
            <div className="stats-card flex-fill">
              <LibraryBooksOutlinedIcon />
              <h5>Total Books</h5>
              <p>{stats.total_books}</p>
              <img src="/images/books.png" alt="green books" />
            </div>
                       
            <div className="stats-card flex-fill">
              <ReviewsOutlinedIcon />
              <h5>Total Reviews</h5>
              <p>{stats.total_reviews}</p>
              <img src="/images/reviews.jpg" alt="green books" />
            </div>
                       
            <div className="stats-card flex-fill">
              <GradeOutlinedIcon/>
             <h5>Average Rating</h5>
             <p>{stats.average_rating}</p>
             <img src="/images/rating.png" alt="peope rating" />
            </div>
          </div>
        </div>
        </>)}
      </div>
    </main>
  </div>
</div>
  );
}

export default Dashboard;