import "./Footer.css";

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-top">
        <div className="footer-brand">
          <h2>✦ BookNest ✦</h2>

          <p>
            Step into a world of stories, magic, knowledge and imagination.
            Every book opens the door to a new adventure.
          </p>
        </div>

        <div className="footer-links">
          <h3>Explore</h3>
          <p>Home</p>
          <p>Trending Books</p>
          <p>Categories</p>
          <p>New Arrivals</p>
        </div>

        <div className="footer-links">
          <h3>Book Categories</h3>
          <p>Fantasy</p>
          <p>Education</p>
          <p>Kids Books</p>
          <p>Novels</p>
        </div>

        <div className="footer-links">
          <h3>Contact</h3>
          <p>📧 support@booknest.com</p>
          <p>📍 Kolkata, India</p>
          <p>📚 Your Magical Book Store</p>
        </div>
      </div>

      <div className="footer-bottom">
        <p>✦ © 2026 BookNest. All Rights Reserved. ✦</p>
      </div>
    </footer>
  );
}

export default Footer;