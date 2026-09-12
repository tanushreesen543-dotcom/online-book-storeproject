import "./FeaturedBooks.css";

function FeaturedBooks() {
  const books = [
    {
      id: 1,
      emoji: "🧙‍♂️",
      title: "The Wizard's Journey",
      author: "Eleanor Moon",
      rating: "★★★★★",
      price: "₹499",
    },
    {
      id: 2,
      emoji: "🔮",
      title: "The Crystal of Magic",
      author: "Luna Blackwood",
      rating: "★★★★★",
      price: "₹599",
    },
    {
      id: 3,
      emoji: "🏰",
      title: "Secrets of the Castle",
      author: "Oliver Night",
      rating: "★★★★☆",
      price: "₹450",
    },
  ];

  return (
    <section className="featured-books">
      <div className="section-heading">
        <p>✦ DISCOVER MAGIC ✦</p>
        <h2>Trending Books</h2>
        <span>
          Explore stories filled with mystery, adventure and magic.
        </span>
      </div>

      <div className="book-container">
        {books.map((book) => (
          <div className="book-card" key={book.id}>
            <div className="book-image">
              <span>{book.emoji}</span>
            </div>

            <div className="book-info">
              <div className="rating">{book.rating}</div>

              <h3>{book.title}</h3>

              <p className="author">by {book.author}</p>

              <div className="book-bottom">
                <h4>{book.price}</h4>

                <button className="add-cart-btn">
                  Add to Cart ✦
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default FeaturedBooks;