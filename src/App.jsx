import { Routes, Route } from "react-router-dom";

import Login from "./pages/Login.jsx";
import Navbar from "./component/Navbar.jsx";
import FeaturedBooks from "./component/FeaturedBooks.jsx";
import Categories from "./component/Categories.jsx";
import Footer from "./component/Footer.jsx";

import "./App.css";

function Home() {
  return (
    <>
      <Navbar />

      <main className="hero">
        <div className="magic-overlay"></div>

        <div className="hero-content">
          <p className="welcome-text">
            ✦ Welcome to BookNest ✦
          </p>

          <h1>
            Discover Your Next
            <br />
            Favorite Book
          </h1>

          <p className="hero-description">
            Step into magical worlds, discover unforgettable stories,
            and let every book take you on an extraordinary adventure.
          </p>

          <button className="explore-btn">
            Explore Books ✨ →
          </button>
        </div>

        <div className="magic-elements">
          ✨ 📖 ✨ 🌙
        </div>
      </main>

      <FeaturedBooks />
      <Categories />
      <Footer />
    </>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/home" element={<Home />} />
    </Routes>
  );
}

export default App;