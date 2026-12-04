
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { categories as catalogCategories } from "../data/catalog.js";
import "./CategoryCatalog.css";

function CategoryCatalog() {
  const navigate = useNavigate();
  const [activeMainCategory, setActiveMainCategory] = useState("All");

  const categories = Array.isArray(catalogCategories)
    ? catalogCategories
    : [];

  const mainCategories = {
    All: null,
    Fiction: [
      "Fantasy", "Mystery", "Adventure", "Magic", "Romance", "Novels",
      "Horror", "Thriller", "Harry Potter", "Fantasy & Magic", "Fairy Tales",
      "Classic Mysteries", "Classic Novels", "Adventure Stories",
    ],
    "Non-fiction": ["History", "Science", "Technology", "Self Development", "Business"],
    "Kids & Young Readers": ["Kids Books", "Kids Story Books", "Disney Princess", "Fairy Tales"],
    Learning: ["Education", "Science", "History", "Technology"],
  };

  const visibleCategories = categories.filter((category) => {
    const exactOptions = mainCategories[activeMainCategory];
    return !exactOptions || exactOptions.includes(category.name);
  });

  return (
    <section className="categories" id="categories">
      <div className="category-heading">
        <p>EXPLORE THE LIBRARY</p>
        <h2>Browse by Main Category</h2>
        <span>Choose a main section, then select an exact book category.</span>
      </div>

      <div className="main-category-options" role="group" aria-label="Main book categories">
        {Object.keys(mainCategories).map((name) => (
          <button
            type="button"
            key={name}
            className={`main-category-option${activeMainCategory === name ? " active" : ""}`}
            aria-pressed={activeMainCategory === name}
            onClick={() => setActiveMainCategory(name)}
          >
            {name}
          </button>
        ))}
      </div>

      <h3 className="exact-category-heading">Exact book categories</h3>

      <div className="category-container">
        {visibleCategories.map((category) => (
          <button
            type="button"
            className="category-card"
            key={category.name}
            onClick={() =>
              navigate(`/category/${encodeURIComponent(category.name)}`)
            }
          >
            <div className="category-icon">{category.icon}</div>
            <h3>{category.name}</h3>
          </button>
        ))}
      </div>

      {categories.length === 0 && (
        <p className="no-books-found">
          No categories are available right now.
        </p>
      )}
    </section>
  );
}

export default CategoryCatalog;
