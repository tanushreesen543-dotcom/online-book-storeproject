import Navbar from "./Navbar.jsx";
import FeaturedBooks from "./FeaturedBooks.jsx";
import Categories from "./Categories.jsx";
import Footer from "./Footer.jsx";
import "../App.css";

function Home() {
  return (
    <><Navbar /><main className="hero"><div className="magic-overlay" /><div className="hero-content"><p className="welcome-text">✦ Welcome to The Magic Shelf ✦</p><h1>Discover Your Next<br />Favorite Book</h1><p className="hero-description">Step into magical worlds, discover unforgettable stories, and let every book take you on an extraordinary adventure.</p><button className="explore-btn">Explore Books ✨ →</button></div><div className="magic-elements">✨ 📖 ✨ 🌙</div></main><FeaturedBooks /><Categories /><Footer /></>
  );
}

export default Home;
