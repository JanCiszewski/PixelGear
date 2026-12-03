import { useState } from "react";

const categoryNames = {
  mouse: "Myszki",
  keyboard: "Klawiatury",
  headphones: "Słuchawki",
  monitor: "Monitory",
};

function newVariant() {
  return {
    _id: `demo-${crypto.randomUUID()}`,
    color: "black",
    price: "",
    stock: "",
    image: "/icons.svg",
  };
}

function newForm() {
  return {
    name: "",
    brand: "",
    description: "",
    category: "mouse",
    variants: [newVariant()],
  };
}

function AdminPanel({
  onBack,
  products,
  onSaveProduct,
  onDeleteProduct,
  onResetChanges,
  hasLocalChanges,
}) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [form, setForm] = useState(null);

  function handleAdd() {
    setEditingProduct(null);
    setForm(newForm());
  }

  function handleEdit(product) {
    setEditingProduct(product);
    setForm({
      name: product.name ?? "",
      brand: product.brand ?? "",
      description: product.description ?? "",
      category: product.category ?? "mouse",
      variants:
        Array.isArray(product.variants) && product.variants.length
          ? product.variants.map((variant) => ({
              ...variant,
              _id: String(variant._id ?? `demo-${crypto.randomUUID()}`),
              price: String(variant.price ?? ""),
              stock: String(variant.stock ?? ""),
            }))
          : [newVariant()],
    });
  }

  function setField(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function setVariant(index, field, value) {
    setForm((previous) => ({
      ...previous,
      variants: previous.variants.map((variant, position) =>
        position === index ? { ...variant, [field]: value } : variant,
      ),
    }));
  }

  function handleSave(event) {
    event.preventDefault();

    if (!form) {
      return;
    }

    const variants = form.variants.map((variant) => ({
      ...variant,
      price: Number(variant.price),
      stock: Number(variant.stock),
      image: variant.image?.trim() || "/icons.svg",
    }));

    const invalid =
      !form.name.trim() ||
      !form.brand.trim() ||
      !form.description.trim() ||
      !Object.hasOwn(categoryNames, form.category) ||
      variants.length === 0 ||
      form.variants.some(
        (variant) =>
          String(variant.price).trim() === "" ||
          String(variant.stock).trim() === "",
      ) ||
      variants.some(
        (variant) =>
          !Number.isFinite(variant.price) ||
          variant.price <= 0 ||
          !Number.isInteger(variant.stock) ||
          variant.stock < 0 ||
          !["black", "white"].includes(variant.color),
      );

    if (invalid) {
      window.alert("Uzupełnij poprawnie wszystkie pola produktu i wariantów.");
      return;
    }

    const duplicate = products.some(
      (product) =>
        product._id !== editingProduct?._id &&
        product.name.trim().toLowerCase() === form.name.trim().toLowerCase(),
    );

    if (duplicate) {
      window.alert("Produkt o takiej nazwie już istnieje.");
      return;
    }

    onSaveProduct({
      ...(editingProduct ?? {}),
      name: form.name.trim(),
      brand: form.brand.trim(),
      description: form.description.trim(),
      category: form.category,
      variants,
    });

    setForm(null);
    setEditingProduct(null);
  }

  function handleDelete(product) {
    const confirmed = window.confirm(
      `Usunąć produkt „${product.name}” z katalogu demo?`,
    );

    if (!confirmed) {
      return;
    }

    onDeleteProduct(product._id);

    if (editingProduct?._id === product._id) {
      setForm(null);
      setEditingProduct(null);
    }
  }

  function handleReset() {
    const confirmed = window.confirm(
      "Cofnąć wszystkie lokalne zmiany w katalogu demo?",
    );

    if (!confirmed) {
      return;
    }

    onResetChanges();
    setForm(null);
    setEditingProduct(null);
  }

  return (
    <section className="admin-panel">
      <button type="button" className="admin-back" onClick={onBack}>
        ← Powrót do sklepu
      </button>

      {!isLoggedIn ? (
        <div className="admin-login">
          <h1>Panel administratora</h1>

          <p>
            Wersja demonstracyjna. Nie jest to prawdziwe logowanie ani
            zabezpieczenie API.
          </p>

          <button type="button" onClick={() => setIsLoggedIn(true)}>
            Otwórz panel demonstracyjny
          </button>
        </div>
      ) : (
        <div className="admin-content">
          <div className="admin-header">
            <h1>Zarządzanie produktami</h1>

            <button
              type="button"
              onClick={() => {
                setIsLoggedIn(false);
                setForm(null);
              }}
            >
              Zamknij panel
            </button>
          </div>

          <p className="admin-notice" role="status">
            Tryb demonstracyjny: zmiany są widoczne w sklepie i zapisywane tylko
            w tej przeglądarce. Nie zmieniają danych w MongoDB.
          </p>

          <div className="admin-toolbar">
            <h2>Produkty ({products.length})</h2>

            <div className="admin-actions">
              <button type="button" onClick={handleAdd}>
                + Dodaj produkt
              </button>

              {hasLocalChanges && (
                <button
                  type="button"
                  className="admin-secondary"
                  onClick={handleReset}
                >
                  Przywróć dane z API
                </button>
              )}
            </div>
          </div>

          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Produkt</th>
                  <th>Kategoria</th>
                  <th>Warianty</th>
                  <th>Cena od</th>
                  <th>Stan</th>
                  <th>Akcje</th>
                </tr>
              </thead>

              <tbody>
                {products.map((product) => {
                  const variants = product.variants ?? [];

                  const prices = variants.map((variant) =>
                    Number(variant.price),
                  );

                  const validPrices = prices.filter(Number.isFinite);

                  const stock = variants.reduce(
                    (sum, item) => sum + (Number(item.stock) || 0),
                    0,
                  );

                  return (
                    <tr key={product._id}>
                      <td>
                        <strong>{product.name}</strong>
                        <small>{product.brand}</small>
                      </td>

                      <td>
                        {categoryNames[product.category] ?? product.category}
                      </td>

                      <td>{variants.length}</td>

                      <td>
                        {validPrices.length
                          ? `${Math.min(...validPrices).toFixed(2)} zł`
                          : "—"}
                      </td>

                      <td>{stock}</td>

                      <td>
                        <div className="admin-actions">
                          <button
                            type="button"
                            onClick={() => handleEdit(product)}
                          >
                            Edytuj
                          </button>

                          <button
                            type="button"
                            className="admin-danger"
                            onClick={() => handleDelete(product)}
                          >
                            Usuń
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {products.length === 0 && (
              <p className="admin-empty">Brak produktów.</p>
            )}
          </div>

          {form && (
            <form className="admin-form" onSubmit={handleSave}>
              <h2>{editingProduct ? "Edytuj produkt" : "Dodaj produkt"}</h2>

              <label htmlFor="admin-name">Nazwa produktu</label>

              <input
                id="admin-name"
                name="name"
                value={form.name}
                onChange={setField}
                required
                maxLength={120}
              />

              <label htmlFor="admin-brand">Marka</label>

              <input
                id="admin-brand"
                name="brand"
                value={form.brand}
                onChange={setField}
                required
                maxLength={100}
              />

              <label htmlFor="admin-description">Opis</label>

              <textarea
                id="admin-description"
                name="description"
                value={form.description}
                onChange={setField}
                required
                rows={3}
              />

              <label htmlFor="admin-category">Kategoria</label>

              <select
                id="admin-category"
                name="category"
                value={form.category}
                onChange={setField}
              >
                {Object.entries(categoryNames).map(([id, name]) => (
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
                  onClick={() =>
                    setForm((previous) => ({
                      ...previous,
                      variants: [...previous.variants, newVariant()],
                    }))
                  }
                >
                  + Dodaj wariant
                </button>
              </div>

              {form.variants.map((variant, index) => (
                <fieldset className="admin-variant" key={variant._id}>
                  <legend>Wariant {index + 1}</legend>

                  <label htmlFor={`variant-color-${variant._id}`}>Kolor</label>

                  <select
                    id={`variant-color-${variant._id}`}
                    value={variant.color}
                    onChange={(event) =>
                      setVariant(index, "color", event.target.value)
                    }
                  >
                    <option value="black">Czarny</option>
                    <option value="white">Biały</option>
                  </select>

                  <label htmlFor={`variant-price-${variant._id}`}>
                    Cena (zł)
                  </label>

                  <input
                    id={`variant-price-${variant._id}`}
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={variant.price}
                    onChange={(event) =>
                      setVariant(index, "price", event.target.value)
                    }
                    required
                  />

                  <label htmlFor={`variant-stock-${variant._id}`}>
                    Stan magazynowy
                  </label>

                  <input
                    id={`variant-stock-${variant._id}`}
                    type="number"
                    min="0"
                    step="1"
                    value={variant.stock}
                    onChange={(event) =>
                      setVariant(index, "stock", event.target.value)
                    }
                    required
                  />

                  <label htmlFor={`variant-image-${variant._id}`}>
                    Ścieżka zdjęcia (opcjonalna)
                  </label>

                  <input
                    id={`variant-image-${variant._id}`}
                    value={variant.image ?? ""}
                    onChange={(event) =>
                      setVariant(index, "image", event.target.value)
                    }
                    placeholder="/images/produkt.png"
                  />

                  <button
                    type="button"
                    className="admin-danger"
                    disabled={form.variants.length === 1}
                    onClick={() =>
                      setForm((previous) => ({
                        ...previous,
                        variants: previous.variants.filter(
                          (_, position) => position !== index,
                        ),
                      }))
                    }
                  >
                    Usuń wariant
                  </button>
                </fieldset>
              ))}

              <div className="admin-form-actions">
                <button type="submit">
                  {editingProduct ? "Zapisz zmiany" : "Dodaj produkt"}
                </button>

                <button
                  type="button"
                  className="admin-secondary"
                  onClick={() => {
                    setForm(null);
                    setEditingProduct(null);
                  }}
                >
                  Anuluj
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </section>
  );
}

export default AdminPanel;
