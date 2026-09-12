import Navbar from "./component/Navbar.jsx";
import FeaturedBooks from "./component/FeaturedBooks.jsx";
import Categories from "./component/Categories.jsx";
import Footer from "./component/Footer.jsx";
import "./App.css";

function App() {
  return (
    <>
      <Navbar />

      {/* Magical Hero Section */}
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

      {/* Trending Books */}
      <FeaturedBooks />

      {/* Categories */}
      <Categories />

      {/* Footer */}
      <Footer />
    </>
  );
}

export default App;