
import { useNavigate } from "react-router-dom";
import { categories } from "../data/catalog.js";
import "./CategoryCatalog.css";

function CategoryCatalog() {
  const navigate = useNavigate();

  return (
    <section className="categories" id="categories">
      <div className="category-heading">
        <p>EXPLORE THE LIBRARY</p>
        <h2>Browse Book Categories</h2>
      </div>

      <div className="category-container">
        {categories.map((category) => (
          <button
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
    </section>
  );
}

export default CategoryCatalog;
