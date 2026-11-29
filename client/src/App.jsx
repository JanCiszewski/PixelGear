import './App.css';
import ProductCard from './components/ProductCard';
import { useEffect, useState } from 'react';
import ProductDetails from './components/ProductDetails';
import { useCart } from './hooks/useCart';
import Cart from './components/Cart';
import {
  getProducts,
  getProductBySlug,
  searchProducts,
} from './services/productsApi';
import { normalizeProduct } from './services/productAdapter';

function App() {
  const {
    cartItems,
    cartCount,
    cartTotal,
    addToCart,
    removeFromCart,
    changeQuantity,
  } = useCart();

  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [apiProducts, setApiProducts] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [apiError, setApiError] = useState(null);
  const [searchResults, setSearchResults] = useState(null);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState(null);

  function navigateToSection(sectionId) {
    setSelectedProduct(null);
    setIsCartOpen(false);
  
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const element = document.getElementById(sectionId);
  
        if (element) {
          element.scrollIntoView({
            behavior: 'smooth',
            block: 'start',
          });
  
          if (sectionId === 'wyszukiwarka') {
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

  async function openProduct(product) {
    setSelectedProduct(product);
    window.scrollTo(0, 0);
  
    if (!product.slug) {
      return;
    }
  
    try {
      const data = await getProductBySlug(product.slug);
  
      setSelectedProduct({
        ...data.product,
        variants: Array.isArray(data.variants)
          ? data.variants
          : [],
      });
    } catch (error) {
      console.error('Nie udało się pobrać szczegółów produktu:', error);
    }
  }

  useEffect(() => {
    let isActive = true;
  
    async function loadProducts() {
      try {
        if (isActive) {
          setIsLoading(true);
          setApiError(null);
          setApiProducts([]);
        }
      
        const data = await getProducts(currentPage, selectedCategory);
    
        const productsFromApi = Array.isArray(data.products)
          ? data.products
          : [];
    
        const normalizedProducts = await Promise.all(
          productsFromApi.map(async (product) => {
            if (!product.slug) {
              return normalizeProduct(product, product.variants);
            }
    
            try {
              const details = await getProductBySlug(product.slug);
    
              return normalizeProduct(
                details.product ?? product,
                details.variants
              );
            } catch (error) {
              console.error(
                'Błąd pobierania wariantów:',
                product.name,
                error
              );
    
              return normalizeProduct(product, product.variants);
            }
          })
        );
    
        if (isActive) {
          setApiProducts(normalizedProducts);
          setTotalPages(Math.max(1, Number(data.totalPages) || 1));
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
  }, [currentPage, selectedCategory]);

  useEffect(() => {
    const query = searchTerm.trim();
  
    if (!query) {
      return;
    }
  
    let isActive = true;
  
    async function loadSearchResults() {
      setSearchLoading(true);
      setSearchError(null);
  
      try {
        const data = await searchProducts(query);
  
        const foundProducts = Array.isArray(data.products)
          ? data.products
          : [];
  
        const normalizedResults = await Promise.all(
          foundProducts.map(async (product) => {
            if (!product.slug) {
              return normalizeProduct(product, product.variants);
            }
  
            try {
              const details = await getProductBySlug(product.slug);
  
              return normalizeProduct(
                details.product ?? product,
                details.variants
              );
            } catch (error) {
              console.error(
                'Błąd pobierania wariantów:',
                product.name,
                error
              );
  
              return normalizeProduct(product, product.variants);
            }
          })
        );
  
        if (isActive) {
          setSearchResults({
            query,
            products: normalizedResults,
          });
  
          setSearchError(null);
        }
      } catch (error) {
        if (isActive) {
          setSearchResults(null);
          setSearchError(error.message);
        }
      } finally {
        if (isActive) {
          setSearchLoading(false);
        }
      }
    }
  
    const timeoutId = setTimeout(() => {
      loadSearchResults();
    }, 350);
  
    return () => {
      isActive = false;
      clearTimeout(timeoutId);
    };
  }, [searchTerm]);

  const isSearching = searchTerm.trim().length > 0;

  const availableProducts = isSearching
    ? searchResults?.query === searchTerm.trim()
      ? searchResults.products
      : []
    : apiProducts;

  const filteredProducts = availableProducts.filter((product) => {
    const matchesCategory = 
      selectedCategory === "all" ||
      product.category === selectedCategory;

    const matchesSearch = product.name
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

    return matchesCategory && matchesSearch;
  });
  

  return(
    <div className="app">
      <header className="header">
        <a href="/" className="logo">
          PIXEL<span>GEAR</span>
        </a>

        <nav className="navigation">
          <button
            type="button"
            className="nav-link"
            onClick={() => navigateToSection('wyszukiwarka')}
          >
            SZUKAJ...
          </button>

          <button
            type="button"
            className="nav-link"
            onClick={() => navigateToSection('produkty')}
          >
            PRODUKTY
          </button>

          <button
            type="button"
            className="nav-link"
            onClick={() => navigateToSection('kategorie')}
          >
            KATEGORIE
          </button>

          <button
            type="button"
            className="cart-header-button"
            onClick={() => {
              setIsCartOpen(true);
              window.scrollTo(0, 0);
            }}
          >
            🛒 KOSZYK ({cartCount})
          </button>
        </nav>
      </header>

      <main>
        {isCartOpen ? (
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
            <p className="hero-label">
              SPRZĘT DLA PRAWDZIWYCH GRACZY
            </p>

            <h1>
              LEVEL UP YOUR
              <span> GAMING SETUP</span>
            </h1>

            <p className="hero-description">
            Odkryj najlepsze akcesoria gamingowe.
            Myszki, klawiatury, słuchawki i monitory,
            które przeniosą Twoją rozgrywkę na wyższy poziom.
            </p>

            <a href="#produkty" className="hero-button">
              Zobacz produkty →
            </a>
          </div>
        </section>
        <section id="produkty" className="products-section">
          <h2>Nasze produkty</h2>
          {isSearching && searchLoading && (
            <p role="status">
              Wyszukiwanie produktów...
            </p>
          )}

          {isSearching && searchError && (
            <p role="alert" className="api-error">
              Nie udało się wyszukać produktów. Sprawdź połączenie z serwerem.
            </p>
          )}

          {isLoading && (
            <p role="status">
              Sprawdzanie połączenia z API...
            </p>
          )}

          {apiError && (
            <p role="alert" className="api-error">
              Nie udało się pobrać produktów.
              Sprawdź połączenie z serwerem i spróbuj ponownie później.
            </p>
          )}

          <input
            id="wyszukiwarka"
            type="search"
            className="product-search"
            placeholder="Szukaj produktu..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />

          <div id="kategorie" className="category-filters">

            <button onClick={() => handleCategoryChange('all')}>
              Wszystkie
            </button>

            <button onClick={() => handleCategoryChange('mouse')}>
              Myszki
            </button>

            <button onClick={() => handleCategoryChange('keyboard')}>
              Klawiatury
            </button>

            <button onClick={() => handleCategoryChange('headphones')}>
              Słuchawki
            </button>

            <button onClick={() => handleCategoryChange('monitor')}>
              Monitory
            </button>
          </div>

          {!isLoading &&
            !(isSearching && (searchLoading || searchError || searchResults?.query !== searchTerm.trim())) &&
            !apiError &&
            filteredProducts.length === 0 && (
            <p role="status" className="empty-products">
              Nie znaleziono produktów spełniających wybrane kryteria.
            </p>
          )}

          <div className="product-grid">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                onSelect={openProduct}
              />
            )) }
          </div>

          {!searchTerm.trim() && !isLoading && !apiError && totalPages > 1 && (
            <div className="pagination">
              <button
                type="button"
                disabled={isLoading || currentPage === 1}
                onClick={() => setCurrentPage((page) => page - 1)}
              >
                ← Poprzednia
              </button>

            <span>
              Strona {currentPage} z {totalPages}
            </span>

            <button
              type="button"
              disabled={isLoading || currentPage >= totalPages}
              onClick={() => setCurrentPage((page) => page + 1)}
            >
              Następna →
            </button>
          </div>
        )}
        </section>
          </>
        )}
      </main>
    </div>
  );
}

export default App;