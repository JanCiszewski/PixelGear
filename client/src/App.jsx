import "./App.css";
import { useState } from "react";
import ProductCard from "./components/ProductCard";
import ProductDetails from "./components/ProductDetails";
import Cart from "./components/Cart";
import AdminPanel from "./components/AdminPanel";
import { useCart } from "./hooks/useCart";
import { useDemoCatalog } from "./hooks/useDemoCatalog";

const PRODUCTS_PER_PAGE = 12;

function App() {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const {
    products,
    saveProduct,
    deleteProduct,
    resetChanges,
    hasLocalChanges,
    isLoading,
    error: apiError,
  } = useDemoCatalog();

  const {
    cartItems,
    cartCount,
    cartTotal,
    addToCart,
    removeFromCart,
    changeQuantity,
  } = useCart(!isLoading && !apiError ? products : null);

  function handleSaveProduct(product) {
    saveProduct(product);
    setCurrentPage(1);
    setSelectedCategory("all");
    setSearchTerm("");
  }

  function handleDeleteProduct(id) {
    deleteProduct(id);
    setCurrentPage(1);
  }

  function navigateToSection(sectionId) {
    setSelectedProduct(null);
    setIsCartOpen(false);
    setIsAdminOpen(false);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const element = document.getElementById(sectionId);

        if (element) {
          element.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });

          if (sectionId === "wyszukiwarka") {
            element.focus({ preventScroll: true });
          }
        }
      });
    });
  }

  function handleCategoryChange(category) {
    setSelectedCategory(category);
    setCurrentPage(1);
  }

  function openProduct(product) {
    setSelectedProduct(product);
    window.scrollTo(0, 0);
  }

  const query = searchTerm.trim().toLocaleLowerCase("pl");

  const filteredProducts = products.filter((product) => {
    const categoryMatches =
      selectedCategory === "all" || product.category === selectedCategory;

    const searchMatches =
      !query ||
      `${product.name ?? ""} ${product.brand ?? ""}`
        .toLocaleLowerCase("pl")
        .includes(query);

    return categoryMatches && searchMatches;
  });

  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / PRODUCTS_PER_PAGE),
  );

  const shownPage = Math.min(currentPage, totalPages);

  const visibleProducts = filteredProducts.slice(
    (shownPage - 1) * PRODUCTS_PER_PAGE,
    shownPage * PRODUCTS_PER_PAGE,
  );

  return (
    <div className="app">
      <header className="header">
        <a href="/" className="logo">
          PIXEL<span>GEAR</span>
        </a>

        <nav className="navigation">
          <button
            type="button"
            className="nav-link"
            onClick={() => navigateToSection("wyszukiwarka")}
          >
            SZUKAJ...
          </button>

          <button
            type="button"
            className="nav-link"
            onClick={() => navigateToSection("produkty")}
          >
            PRODUKTY
          </button>

          <button
            type="button"
            className="nav-link"
            onClick={() => navigateToSection("kategorie")}
          >
            KATEGORIE
          </button>

          <button
            type="button"
            className="cart-header-button"
            onClick={() => {
              setIsAdminOpen(false);
              setSelectedProduct(null);
              setIsCartOpen(true);
              window.scrollTo(0, 0);
            }}
          >
            🛒 KOSZYK ({cartCount})
          </button>
        </nav>
      </header>

      <main>
        {isAdminOpen ? (
          <AdminPanel
            onBack={() => setIsAdminOpen(false)}
            products={products}
            onSaveProduct={handleSaveProduct}
            onDeleteProduct={handleDeleteProduct}
            onResetChanges={resetChanges}
            hasLocalChanges={hasLocalChanges}
          />
        ) : isCartOpen ? (
          <Cart
            items={cartItems}
            total={cartTotal}
            onBack={() => setIsCartOpen(false)}
            onRemove={removeFromCart}
            onChangeQuantity={changeQuantity}
          />
        ) : selectedProduct ? (
          <ProductDetails
            product={selectedProduct}
            onBack={() => setSelectedProduct(null)}
            onAddToCart={addToCart}
          />
        ) : (
          <>
            <section className="hero">
              <div className="hero-content">
                <p className="hero-label">SPRZĘT DLA PRAWDZIWYCH GRACZY</p>

                <h1>
                  LEVEL UP YOUR
                  <span> GAMING SETUP</span>
                </h1>

                <p className="hero-description">
                  Odkryj najlepsze akcesoria gamingowe. Myszki, klawiatury,
                  słuchawki i monitory, które przeniosą Twoją rozgrywkę na
                  wyższy poziom.
                </p>

                <a href="#produkty" className="hero-button">
                  Zobacz produkty →
                </a>
              </div>
            </section>

            <section id="produkty" className="products-section">
              <h2>Nasze produkty</h2>

              {isLoading && <p role="status">Pobieranie produktów z API...</p>}

              {apiError && (
                <p role="alert" className="api-error">
                  Nie udało się pobrać katalogu z API: {apiError}. Lokalne
                  produkty demonstracyjne pozostają dostępne.
                </p>
              )}

              {hasLocalChanges && (
                <p role="status" className="catalog-demo-notice">
                  Katalog demonstracyjny: zmiany z panelu administratora są
                  widoczne tylko w tej przeglądarce, nie w bazie MongoDB.
                </p>
              )}

              <input
                id="wyszukiwarka"
                type="search"
                className="product-search"
                placeholder="Szukaj produktu..."
                value={searchTerm}
                onChange={(event) => {
                  setSearchTerm(event.target.value);
                  setCurrentPage(1);
                }}
              />

              <div id="kategorie" className="category-filters">
                <button
                  type="button"
                  onClick={() => handleCategoryChange("all")}
                >
                  Wszystkie
                </button>

                <button
                  type="button"
                  onClick={() => handleCategoryChange("mouse")}
                >
                  Myszki
                </button>

                <button
                  type="button"
                  onClick={() => handleCategoryChange("keyboard")}
                >
                  Klawiatury
                </button>

                <button
                  type="button"
                  onClick={() => handleCategoryChange("headphones")}
                >
                  Słuchawki
                </button>

                <button
                  type="button"
                  onClick={() => handleCategoryChange("monitor")}
                >
                  Monitory
                </button>
              </div>

              {!isLoading && filteredProducts.length === 0 && (
                <p role="status" className="empty-products">
                  Nie znaleziono produktów spełniających wybrane kryteria.
                </p>
              )}

              <div className="product-grid">
                {visibleProducts.map((product) => (
                  <ProductCard
                    key={product._id}
                    product={product}
                    onSelect={openProduct}
                  />
                ))}
              </div>

              {!isLoading && totalPages > 1 && (
                <div className="pagination">
                  <button
                    type="button"
                    disabled={shownPage === 1}
                    onClick={() => setCurrentPage(shownPage - 1)}
                  >
                    ← Poprzednia
                  </button>

                  <span>
                    Strona {shownPage} z {totalPages}
                  </span>

                  <button
                    type="button"
                    disabled={shownPage >= totalPages}
                    onClick={() => setCurrentPage(shownPage + 1)}
                  >
                    Następna →
                  </button>
                </div>
              )}
            </section>
          </>
        )}
      </main>

      <footer className="site-footer">
        <span>© PixelGear — projekt demonstracyjny</span>

        <button
          type="button"
          className="admin-footer-link"
          onClick={() => {
            setIsCartOpen(false);
            setSelectedProduct(null);
            setIsAdminOpen(true);
            window.scrollTo(0, 0);
          }}
        >
          Panel administratora
        </button>
      </footer>
    </div>
  );
}

export default App;
