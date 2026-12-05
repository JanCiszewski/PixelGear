import "./App.css";
import { useEffect, useState } from "react";
import ProductCard from "./components/ProductCard";
import ProductDetails from "./components/ProductDetails";
import Cart from "./components/Cart";
import AdminPanel from "./components/AdminPanel";
import { useCart } from "./hooks/useCart";
import { getProducts, getProductBySlug } from "./services/productsApi";
import { normalizeProduct } from "./services/productAdapter";

const PRODUCTS_PER_PAGE = 12;

async function loadCompleteCatalog() {
  const firstPage = await getProducts(1, "all");

  const totalPages = Math.max(1, Number(firstPage.totalPages) || 1);

  if (totalPages > 50) {
    throw new Error("Katalog przekracza limit wersji demonstracyjnej.");
  }

  const allProducts = Array.isArray(firstPage.products)
    ? [...firstPage.products]
    : [];

  for (let page = 2; page <= totalPages; page += 1) {
    const result = await getProducts(page, "all");

    if (Array.isArray(result.products)) {
      allProducts.push(...result.products);
    }
  }

  return Promise.all(
    allProducts.map(async (product) => {
      if (!product.slug) {
        return normalizeProduct(product, product.variants);
      }

      try {
        const details = await getProductBySlug(product.slug);

        return normalizeProduct(
          details.product ?? product,
          details.variants ?? product.variants,
        );
      } catch (error) {
        console.error("Błąd pobierania wariantów:", product.name, error);
        return normalizeProduct(product, product.variants);
      }
    }),
  );
}


function App() {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);


  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [apiError, setApiError] = useState(null);
  
  useEffect(() => {
    let isActive = true;
  
    async function loadProducts() {
      try {
        const result = await loadCompleteCatalog();
  
        if (isActive) {
          setProducts(result);
          setApiError(null);
        }
      } catch (error) {
        if (isActive) {
          setApiError(error.message);
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }
  
    loadProducts();
  
    return () => {
      isActive = false;
    };
  }, []);
  

  const {
    cartItems,
    cartCount,
    cartTotal,
    addToCart,
    removeFromCart,
    changeQuantity,
  } = useCart(!isLoading && !apiError ? products : null);

  async function handleCatalogChanged() {
    const updatedProducts = await loadCompleteCatalog();
  
    setProducts(updatedProducts);
    setApiError(null);
    setSelectedProduct(null);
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
            onCatalogChanged={handleCatalogChanged}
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
                  Nie udało się pobrać produktów: {apiError}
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
