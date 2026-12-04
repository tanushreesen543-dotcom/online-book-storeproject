import "./Footer.css";

const contactEmails = [
  "sa2479125@gmail.com",
  "sandip.maity3210@gmail.com",
  "ashadiqbal916@gmail.com",
  "tanushreesen543@gmail.com",
];

const teamEmailList = contactEmails.join(",");

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-top">
        <div className="footer-brand">
          <h2>✦ The Magic Shelf ✦</h2>
          <p>Step into a world of stories, magic, knowledge and imagination. Every book opens the door to a new adventure.</p>
        </div>
        <div className="footer-links">
          <h3>Explore</h3>
          <a href="/">Home</a>
          <a href="/#books">Trending Books</a>
          <a href="/#categories">Categories</a>
          <a href="/#books">New Arrivals</a>
        </div>
        <div className="footer-links">
          <h3>Book Categories</h3>
          <a href="/#categories">Fantasy</a>
          <a href="/#categories">Education</a>
          <a href="/#categories">Kids Books</a>
          <a href="/#categories">Novels</a>
        </div>
        <div className="footer-links footer-contact">
          <h3>Contact</h3>
          {contactEmails.map((email) => (
            <a key={email} href={`mailto:${email}`}>📧 {email}</a>
          ))}
          <p>📍 Kolkata, India</p>
          <p>📚 Your Magical Book Store</p>
        </div>
        <div className="footer-links">
          <h3>Help</h3>
          <a href={`mailto:${teamEmailList}?subject=${encodeURIComponent("Help with The Magic Shelf")}`}>
            Get help by email
          </a>
          <p>For help with orders, accounts, or using the store, email our team.</p>
        </div>
        <div className="footer-links">
          <h3>Feedback</h3>
          <a href={`mailto:${teamEmailList}?subject=${encodeURIComponent("Feedback for The Magic Shelf")}`}>
            Send us feedback
          </a>
          <p>We welcome your suggestions and ideas for improving the store.</p>
        </div>
      </div>
      <div className="footer-bottom"><p>✦ © 2026 The Magic Shelf. All Rights Reserved. ✦</p></div>
    </footer>
  );
}

export default Footer;
