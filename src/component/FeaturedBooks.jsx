import "./FeaturedBooks.css";
import { booksByCategory } from "../data/catalog.js";

function FeaturedBooks({ onAddToCart, searchQuery = "" }) {
  const books = [
    {
      id: 1,
      emoji: "🦁",
      coverUrl: "https://covers.openlibrary.org/b/id/1817727-L.jpg",
      title: "The Lion King",
      author: "Disney Books",
      rating: "★★★★★",
      price: "₹399",
    },
    {
      id: 2,
      emoji: "❄️",
      coverUrl: "https://covers.openlibrary.org/b/id/8114083-L.jpg",
      title: "Frozen",
      author: "Disney Books",
      rating: "★★★★★",
      price: "₹449",
    },
    {
      id: 3,
      emoji: "🌹",
      coverUrl: "https://covers.openlibrary.org/b/id/6490902-L.jpg",
      title: "Beauty and the Beast",
      author: "Disney Books",
      rating: "★★★★★",
      price: "₹379",
    },
    {
      id: 4,
      emoji: "🧙‍♂️",
      coverUrl: "https://covers.openlibrary.org/b/isbn/9780261102217-L.jpg",
      title: "The Hobbit",
      author: "J.R.R. Tolkien",
      rating: "★★★★★",
      price: "₹449",
    },
    {
      id: 5,
      emoji: "🐉",
      coverUrl: "https://covers.openlibrary.org/b/isbn/9780545029360-L.jpg",
      title: "Eragon",
      author: "Christopher Paolini",
      rating: "★★★★☆",
      price: "₹399",
    },
    {
      id: 6,
      emoji: "✨",
      coverUrl: "https://covers.openlibrary.org/b/isbn/9780756404741-L.jpg",
      title: "The Name of the Wind",
      author: "Patrick Rothfuss",
      rating: "★★★★☆",
      price: "₹449",
    },
    {
      id: 7,
      emoji: "📕",
      coverUrl: "https://covers.openlibrary.org/b/isbn/9780140449136-L.jpg",
      title: "Crime and Punishment",
      author: "Fyodor Dostoevsky",
      rating: "★★★★★",
      price: "₹399",
      readUrl: "https://magicbookshelf.org/read/crime-and-punishment/",
    },
    {
      id: 8,
      emoji: "✨",
      title: "The Magic of Fedrica",
      author: "Unknown",
      rating: "★★★★☆",
      price: "₹349",
    },
    {
      id: 9,
      emoji: "📖",
      coverUrl: "https://covers.openlibrary.org/b/isbn/9780141439518-L.jpg",
      title: "Pride and Prejudice",
      author: "Jane Austen",
      rating: "★★★★★",
      price: "₹299",
      readUrl: "https://magicbookshelf.org/read/pride-and-prejudice/",
    },
    {
      id: 10,
      emoji: "📚",
      coverUrl: "https://covers.openlibrary.org/b/isbn/9780140449242-L.jpg",
      title: "The Brothers Karamazov",
      author: "Fyodor Dostoevsky",
      rating: "★★★★★",
      price: "₹449",
      readUrl: "https://magicbookshelf.org/read/the-brothers-karamazov/",
    },
    {
      id: 11,
      emoji: "🔎",
      coverUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/43/The_Hound_of_the_Baskervilles_1st_ed_cover.jpg/960px-The_Hound_of_the_Baskervilles_1st_ed_cover.jpg",
      title: "The Hound of the Baskervilles",
      author: "Arthur Conan Doyle",
      rating: "★★★★★",
      price: "₹329",
    },
    {
      id: 12,
      emoji: "🏜️",
      coverUrl: "https://covers.openlibrary.org/b/title/Dune-L.jpg",
      title: "Dune",
      author: "Frank Herbert",
      rating: "★★★★★",
      price: "₹499",
    },
    {
      id: 13,
      emoji: "⚡",
      coverUrl: "https://covers.openlibrary.org/b/title/Harry%20Potter%20and%20the%20Sorcerer%27s%20Stone-L.jpg",
      title: "Harry Potter and the Sorcerer's Stone",
      author: "J.K. Rowling",
      rating: "★★★★★",
      price: "₹449",
    },
    {
      id: 14,
      emoji: "🌱",
      coverUrl: "https://covers.openlibrary.org/b/title/Atomic%20Habits-L.jpg",
      title: "Atomic Habits",
      author: "James Clear",
      rating: "★★★★★",
      price: "₹399",
    },
    {
      id: 15,
      emoji: "🧠",
      coverUrl: "https://covers.openlibrary.org/b/title/The%20Silent%20Patient-L.jpg",
      title: "The Silent Patient",
      author: "Alex Michaelides",
      rating: "★★★★☆",
      price: "₹379",
    },
    {
      id: 16,
      emoji: "⚗️",
      coverUrl: "https://covers.openlibrary.org/b/title/The%20Alchemist-L.jpg",
      title: "The Alchemist",
      author: "Paulo Coelho",
      rating: "★★★★★",
      price: "₹349",
    },
    {
      id: 17,
      emoji: "🕸️",
      coverUrl: "https://covers.openlibrary.org/b/title/Charlotte%27s%20Web-L.jpg",
      title: "Charlotte's Web",
      author: "E.B. White",
      rating: "★★★★★",
      price: "₹299",
    },
    {
      id: 18,
      emoji: "👁️",
      coverUrl: "https://covers.openlibrary.org/b/title/1984-L.jpg",
      title: "1984",
      author: "George Orwell",
      rating: "★★★★★",
      price: "₹329",
    },
    {
      id: 19,
      emoji: "🗝️",
      coverUrl: "https://covers.openlibrary.org/b/title/The%20Book%20Thief-L.jpg",
      title: "The Book Thief",
      author: "Markus Zusak",
      rating: "★★★★★",
      price: "₹399",
    },
    {
      id: 20,
      emoji: "🔐",
      coverUrl: "https://covers.openlibrary.org/b/title/The%20Da%20Vinci%20Code-L.jpg",
      title: "The Da Vinci Code",
      author: "Dan Brown",
      rating: "★★★★☆",
      price: "₹379",
    },
    {
      id: 21,
      emoji: "💰",
      coverUrl: "https://covers.openlibrary.org/b/title/The%20Psychology%20of%20Money-L.jpg",
      title: "The Psychology of Money",
      author: "Morgan Housel",
      rating: "★★★★★",
      price: "₹399",
    },
  ];

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const catalogBooks = Object.values(booksByCategory).flat();
  const searchableBooks = normalizedQuery ? [...books, ...catalogBooks] : books;
  const visibleBooks = searchableBooks.filter((book) =>
    `${book.title} ${book.author}`.toLowerCase().includes(normalizedQuery)
  );

  return (
    <section className="featured-books" id="books">
      <div className="section-heading">
        <p>✦ DISCOVER MAGIC ✦</p>
        <h2>{normalizedQuery ? `Search results for “${searchQuery.trim()}”` : "Trending Books"}</h2>
        <span>
          Explore stories filled with mystery, adventure and magic.
        </span>
      </div>

      <div className="carousel-controls" aria-label="Trending book carousel controls">
        <button type="button" onClick={() => document.getElementById("book-carousel")?.scrollBy({ left: -320, behavior: "smooth" })} aria-label="Show previous books">←</button>
        <button type="button" onClick={() => document.getElementById("book-carousel")?.scrollBy({ left: 320, behavior: "smooth" })} aria-label="Show more books">→</button>
      </div>
      <div className="book-container" id="book-carousel">
        {visibleBooks.map((book) => (
          <div className="book-card" key={book.id}>
            <div className="book-image">
              {book.coverUrl && <img className="book-cover" src={book.coverUrl} alt={`${book.title} front cover`} loading="lazy" decoding="async" onError={(event) => { event.currentTarget.style.display = "none"; event.currentTarget.parentElement?.classList.add("book-image-fallback"); }} />}
              <span className={book.coverUrl ? "book-cover-fallback" : ""}>{book.emoji}</span>
            </div>

            <div className="book-info">
              <div className="rating">{book.rating}</div>

              <h3>{book.title}</h3>

              <p className="author">by {book.author}</p>

              {book.readUrl && <a className="read-online-link" href={book.readUrl} target="_blank" rel="noreferrer">Read online</a>}

              <div className="book-bottom">
                <h4>{book.price}</h4>

                <button className="add-cart-btn" onClick={() => onAddToCart(book)}>
                  Add to Cart ✦
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
      {normalizedQuery && visibleBooks.length === 0 && (
        <div className="no-books-found">
          <span aria-hidden="true">🔍</span>
          <h3>Book not found</h3>
          <p>We could not find a book or author matching “{searchQuery.trim()}”.</p>
        </div>
      )}
    </section>
  );
}

export default FeaturedBooks;
