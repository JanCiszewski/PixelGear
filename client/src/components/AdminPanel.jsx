
import { useState } from "react";
import {
  loginAdmin,
  logoutAdmin,
  createAdminProduct,
  updateAdminProduct,
  deleteAdminProduct,
} from "../services/adminApi";

const categories = {
  mouse: "Myszki",
  keyboard: "Klawiatury",
  headphones: "Słuchawki",
  monitor: "Monitory",
};

function createEmptyVariant() {
  return {
    localId: crypto.randomUUID(),
    id: null,
    color: "black",
    price: "",
    stock: "",
    image: "/icons.svg",
  };
}

function createEmptyForm() {
  return {
    name: "",
    brand: "",
    description: "",
    category: "mouse",
    variants: [createEmptyVariant()],
  };
}

function AdminPanel({ onBack, products = [], onCatalogChanged }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");

  const [editingProduct, setEditingProduct] = useState(null);
  const [form, setForm] = useState(null);

  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  function clearMessages() {
    setError("");
    setMessage("");
  }

  function handleError(cause) {
    if (cause.status === 401 || cause.status === 403) {
      setIsLoggedIn(false);
      setPassword("");
      setForm(null);
      setEditingProduct(null);
      setError("Brak autoryzacji. Zaloguj się ponownie.");
      return;
    }

    setError(cause.message || "Wystąpił nieznany błąd.");
  }

  async function handleLogin(event) {
    event.preventDefault();
    clearMessages();

    if (!username.trim() || !password) {
      setError("Podaj login i hasło.");
      return;
    }

    setIsBusy(true);

    try {
      const result = await loginAdmin(username.trim(), password);

      if (result?.success === false) {
        throw new Error(
          result.message || "Nie udało się zalogować.",
        );
      }

      setIsLoggedIn(true);
      setPassword("");
      setMessage("Zalogowano pomyślnie.");
    } catch (cause) {
      setError(cause.message || "Logowanie nie powiodło się.");
    } finally {
      setIsBusy(false);
    }
  }

  async function handleLogout() {
    clearMessages();
    setIsBusy(true);

    try {
      await logoutAdmin();

      setIsLoggedIn(false);
      setForm(null);
      setEditingProduct(null);
      setPassword("");
      setMessage("Wylogowano.");
    } catch (cause) {
      setError(
        cause.message ||
          "Nie udało się wylogować. Spróbuj ponownie.",
      );
    } finally {
      setIsBusy(false);
    }
  }

  function handleAdd() {
    clearMessages();
    setEditingProduct(null);
    setForm(createEmptyForm());
  }

  function handleEdit(product) {
    clearMessages();
    setEditingProduct(product);

    setForm({
      name: product.name ?? "",
      brand: product.brand ?? "",
      description: product.description ?? "",
      category: product.category ?? "mouse",
      variants:
        Array.isArray(product.variants) &&
        product.variants.length > 0
          ? product.variants.map((variant) => ({
              localId: crypto.randomUUID(),
              id: variant._id ? String(variant._id) : null,
              color: variant.color ?? "black",
              price: String(variant.price ?? ""),
              stock: String(variant.stock ?? ""),
              image: variant.image ?? "/icons.svg",
            }))
          : [createEmptyVariant()],
    });
  }

  function handleFieldChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function handleVariantChange(localId, name, value) {
    setForm((previous) => ({
      ...previous,
      variants: previous.variants.map((variant) =>
        variant.localId === localId
          ? { ...variant, [name]: value }
          : variant,
      ),
    }));
  }

  function handleAddVariant() {
    setForm((previous) => ({
      ...previous,
      variants: [...previous.variants, createEmptyVariant()],
    }));
  }

  function handleRemoveVariant(localId) {
    setForm((previous) => ({
      ...previous,
      variants: previous.variants.filter(
        (variant) => variant.localId !== localId,
      ),
    }));
  }

  function validateForm() {
    if (
      !form.name.trim() ||
      !form.brand.trim() ||
      !form.description.trim()
    ) {
      return "Uzupełnij nazwę, markę i opis produktu.";
    }

    if (!Object.hasOwn(categories, form.category)) {
      return "Wybierz prawidłową kategorię.";
    }

    if (form.variants.length === 0) {
      return "Produkt musi mieć przynajmniej jeden wariant.";
    }

    for (const variant of form.variants) {
      const price = Number(variant.price);
      const stock = Number(variant.stock);

      if (
        String(variant.price).trim() === "" ||
        !Number.isFinite(price) ||
        price <= 0
      ) {
        return "Cena wariantu musi być większa od zera.";
      }

      if (
        String(variant.stock).trim() === "" ||
        !Number.isSafeInteger(stock) ||
        stock < 0
      ) {
        return "Stan magazynowy musi być liczbą całkowitą od zera.";
      }

      if (!["black", "white"].includes(variant.color)) {
        return "Wybierz prawidłowy kolor wariantu.";
      }

      if (!variant.image.trim()) {
        return "Podaj ścieżkę zdjęcia wariantu.";
      }
    }

    return null;
  }

  async function handleSave(event) {
    event.preventDefault();
    clearMessages();

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    const productData = {
      name: form.name.trim(),
      brand: form.brand.trim(),
      description: form.description.trim(),
      category: form.category,
    };

    const variants = form.variants.map((variant) => ({
      color: variant.color,
      price: Number(variant.price),
      stock: Number(variant.stock),
      image: variant.image.trim(),
    }));

    setIsBusy(true);

    try {
      if (editingProduct) {
        const updateVariants = form.variants
          .filter((variant) => variant.id)
          .map((variant) => ({
            id: variant.id,
            color: variant.color,
            price: Number(variant.price),
            stock: Number(variant.stock),
            image: variant.image.trim(),
          }));

        const newVariants = form.variants
          .filter((variant) => !variant.id)
          .map((variant) => ({
            color: variant.color,
            price: Number(variant.price),
            stock: Number(variant.stock),
            image: variant.image.trim(),
          }));

        await updateAdminProduct(editingProduct._id, {
          product: productData,
          updateVariants,
          newVariants,
        });

        setMessage("Produkt został zaktualizowany w bazie danych.");
      } else {
        await createAdminProduct({
          ...productData,
          variants,
        });

        setMessage("Produkt został dodany do bazy danych.");
      }

      setForm(null);
      setEditingProduct(null);

      if (onCatalogChanged) {
        await onCatalogChanged();
      }
    } catch (cause) {
      handleError(cause);
    } finally {
      setIsBusy(false);
    }
  }

  async function handleDelete(product) {
    const confirmed = window.confirm(
      `Czy na pewno chcesz usunąć produkt „${product.name}” z bazy danych?`,
    );

    if (!confirmed) {
      return;
    }

    clearMessages();
    setIsBusy(true);

    try {
      await deleteAdminProduct(product._id);

      setMessage("Produkt został usunięty z bazy danych.");

      if (editingProduct?._id === product._id) {
        setEditingProduct(null);
        setForm(null);
      }

      if (onCatalogChanged) {
        await onCatalogChanged();
      }
    } catch (cause) {
      handleError(cause);
    } finally {
      setIsBusy(false);
    }
  }

  return (
    <section className="admin-panel">
      <button
        type="button"
        className="admin-back"
        onClick={onBack}
      >
        ← Powrót do sklepu
      </button>

      {!isLoggedIn ? (
        <div className="admin-login">
          <h1>PixelGear Admin</h1>
          <p>Zaloguj się, aby zarządzać produktami.</p>

          <form onSubmit={handleLogin}>
            <label htmlFor="admin-username">Login</label>
            <input
              id="admin-username"
              type="text"
              autoComplete="username"
              value={username}
              onChange={(event) =>
                setUsername(event.target.value)
              }
              disabled={isBusy}
              required
            />

            <label htmlFor="admin-password">Hasło</label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) =>
                setPassword(event.target.value)
              }
              disabled={isBusy}
              required
            />

            <button type="submit" disabled={isBusy}>
              {isBusy ? "Logowanie..." : "Zaloguj się"}
            </button>
          </form>
        </div>
      ) : (
        <div className="admin-content">
          <div className="admin-header">
            <h1>Zarządzanie produktami</h1>

            <button
              type="button"
              onClick={handleLogout}
              disabled={isBusy}
            >
              Wyloguj
            </button>
          </div>

          <div className="admin-toolbar">
            <h2>Produkty ({products.length})</h2>

            <button
              type="button"
              onClick={handleAdd}
              disabled={isBusy}
            >
              + Dodaj produkt
            </button>
          </div>

          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Produkt</th>
                  <th>Kategoria</th>
                  <th>Warianty</th>
                  <th>Akcje</th>
                </tr>
              </thead>

              <tbody>
                {products.map((product) => (
                  <tr key={product._id}>
                    <td>
                      <strong>{product.name}</strong>
                      <small>{product.brand}</small>
                    </td>

                    <td>
                      {categories[product.category] ??
                        product.category}
                    </td>

                    <td>{product.variants?.length ?? 0}</td>

                    <td>
                      <div className="admin-actions">
                        <button
                          type="button"
                          onClick={() => handleEdit(product)}
                          disabled={isBusy}
                        >
                          Edytuj
                        </button>

                        <button
                          type="button"
                          className="admin-danger"
                          onClick={() => handleDelete(product)}
                          disabled={isBusy}
                        >
                          Usuń
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {products.length === 0 && (
              <p className="admin-empty">
                Brak produktów w katalogu.
              </p>
            )}
          </div>

          {form && (
            <form className="admin-form" onSubmit={handleSave}>
              <h2>
                {editingProduct
                  ? "Edytuj produkt"
                  : "Dodaj produkt"}
              </h2>

              <label htmlFor="admin-name">Nazwa produktu</label>
              <input
                id="admin-name"
                name="name"
                value={form.name}
                onChange={handleFieldChange}
                required
                disabled={isBusy}
              />

              <label htmlFor="admin-brand">Marka</label>
              <input
                id="admin-brand"
                name="brand"
                value={form.brand}
                onChange={handleFieldChange}
                required
                disabled={isBusy}
              />

              <label htmlFor="admin-description">Opis</label>
              <textarea
                id="admin-description"
                name="description"
                rows={3}
                value={form.description}
                onChange={handleFieldChange}
                required
                disabled={isBusy}
              />

              <label htmlFor="admin-category">Kategoria</label>
              <select
                id="admin-category"
                name="category"
                value={form.category}
                onChange={handleFieldChange}
                disabled={isBusy}
              >
                {Object.entries(categories).map(([id, name]) => (
                  <option value={id} key={id}>
                    {name}
                  </option>
                ))}
              </select>

              <div className="admin-variants-header">
                <h3>Warianty produktu</h3>

                <button
                  type="button"
                  className="admin-secondary"
                  onClick={handleAddVariant}
                  disabled={isBusy}
                >
                  + Dodaj wariant
                </button>
              </div>

              {form.variants.map((variant, index) => (
                <fieldset
                  className="admin-variant"
                  key={variant.localId}
                  disabled={isBusy}
                >
                  <legend>Wariant {index + 1}</legend>

                  <label htmlFor={`color-${variant.localId}`}>
                    Kolor
                  </label>
                  <select
                    id={`color-${variant.localId}`}
                    value={variant.color}
                    onChange={(event) =>
                      handleVariantChange(
                        variant.localId,
                        "color",
                        event.target.value,
                      )
                    }
                  >
                    <option value="black">Czarny</option>
                    <option value="white">Biały</option>
                  </select>

                  <label htmlFor={`price-${variant.localId}`}>
                    Cena (zł)
                  </label>
                  <input
                    id={`price-${variant.localId}`}
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={variant.price}
                    onChange={(event) =>
                      handleVariantChange(
                        variant.localId,
                        "price",
                        event.target.value,
                      )
                    }
                    required
                  />

                  <label htmlFor={`stock-${variant.localId}`}>
                    Stan magazynowy
                  </label>
                  <input
                    id={`stock-${variant.localId}`}
                    type="number"
                    min="0"
                    step="1"
                    value={variant.stock}
                    onChange={(event) =>
                      handleVariantChange(
                        variant.localId,
                        "stock",
                        event.target.value,
                      )
                    }
                    required
                  />

                  <label htmlFor={`image-${variant.localId}`}>
                    Ścieżka zdjęcia
                  </label>
                  <input
                    id={`image-${variant.localId}`}
                    value={variant.image}
                    onChange={(event) =>
                      handleVariantChange(
                        variant.localId,
                        "image",
                        event.target.value,
                      )
                    }
                    required
                  />

                  {!variant.id && form.variants.length > 1 && (
                    <button
                      type="button"
                      className="admin-danger"
                      onClick={() =>
                        handleRemoveVariant(variant.localId)
                      }
                    >
                      Usuń nowy wariant
                    </button>
                  )}
                </fieldset>
              ))}

              {editingProduct && (
                <p>
                  Usuwanie istniejących wariantów będzie
                  dostępne po dodaniu odpowiedniej funkcji
                  w backendzie.
                </p>
              )}

              <div className="admin-form-actions">
                <button type="submit" disabled={isBusy}>
                  {isBusy
                    ? "Zapisywanie..."
                    : editingProduct
                      ? "Zapisz zmiany"
                      : "Dodaj produkt"}
                </button>

                <button
                  type="button"
                  className="admin-secondary"
                  onClick={() => {
                    setForm(null);
                    setEditingProduct(null);
                    clearMessages();
                  }}
                  disabled={isBusy}
                >
                  Anuluj
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {error && (
        <p className="api-error" role="alert">
          {error}
        </p>
      )}

      {message && (
        <p className="admin-notice" role="status">
          {message}
        </p>
      )}
    </section>
  );
}

export default AdminPanel;
