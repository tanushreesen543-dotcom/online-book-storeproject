import "./Categories.css";

function Categories() {
  const categories = [
    { icon: "🪄", name: "Fantasy" },
    { icon: "🔮", name: "Mystery" },
    { icon: "🐉", name: "Adventure" },
    { icon: "🏰", name: "Magic" },
    { icon: "📜", name: "History" },
    { icon: "🌙", name: "Romance" },

    { icon: "📚", name: "Education" },
    { icon: "🧸", name: "Kids Books" },
    { icon: "📖", name: "Novels" },
    { icon: "🔬", name: "Science" },
    { icon: "💻", name: "Technology" },
    { icon: "🧠", name: "Self Development" },

    { icon: "👻", name: "Horror" },
    { icon: "🕵️", name: "Thriller" },
    { icon: "💼", name: "Business" },
  ];

  return (
    <section className="categories">
      <div className="category-heading">
        <p>✦ EXPLORE THE LIBRARY ✦</p>

        <h2>Browse Book Categories</h2>

        <span>
          Choose your favorite category and discover amazing books.
        </span>
      </div>

      <div className="category-container">
        {categories.map((category, index) => (
          <div className="category-card" key={index}>
            <div className="category-icon">
              {category.icon}
            </div>

            <h3>{category.name}</h3>

            <p>Explore Collection ✦</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default Categories;