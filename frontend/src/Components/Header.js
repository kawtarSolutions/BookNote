import React from "react";
import { useNavigate } from 'react-router-dom';


function Header() {
  const navigate = useNavigate();
  function goHome() {
    navigate("/");
  }
    return(
        <div className="Header">
         <header className="d-flex justify-content-between align-items-center p-3 mb-4 border-bottom">
          <div className="d-flex align-items-center">
            <img
              className="logo"
              src="/images/logo.png"
              alt="book logo"
              onClick={() => goHome()}

            />
          </div>
          <nav className="nav nav-pills">
            <a className="nav-link btn btn-lg btn-light fw-bold border-white bg-white pink" href="/">
              Home
            </a>
            <a className="nav-link btn btn-lg btn-light fw-bold border-white text-light" href="/books">
              Library
            </a>
            <a className="nav-link btn btn-lg btn-light fw-bold border-white text-light" href="/authors">
              Authors
            </a>
          </nav>
        </header>
        </div>
    )
}

export default Header;