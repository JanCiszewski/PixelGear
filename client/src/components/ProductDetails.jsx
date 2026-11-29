import { useState } from 'react';

function ProductDetails({ product, onBack, onAddToCart }) {
  const [selectedVariantIndex, setSelectedVariantIndex] = useState(0);

  const variants = product.variants ?? [];
  const variant = variants[selectedVariantIndex];

    const icons = {
        mouse: "🖱️",
        keyboard: "⌨️",
        headphones: "🎧",
        monitor: "🖥️"
    };

    return (
        <section className = "product-details">
            <button onClick={onBack}>
                ← wróć do produktów
            </button>

            <div className="details-layout">
                <div className="details-image">
                    {icons[product.category]}
                </div>

                <div className="details-info">
                    <h1>{product.name}</h1>

                <p>
                    {product.description || "Opis produktu"}
                </p>

                <h2>
                    {variant?.price != null
                        ? `${variant.price} zł`
                        : 'Cena niedostępna'}
                </h2>

                {variants.length > 1 && (
  <div className="product-variants">
    <p>Wybierz wariant:</p>

    <div className="variant-buttons">
      {variants.map((item, index) => (
        <button
          key={item._id ?? index}
          type="button"
          className={
            selectedVariantIndex === index
              ? 'variant-button active'
              : 'variant-button'
          }
          onClick={() => setSelectedVariantIndex(index)}
        >
          {item.color || `Wariant ${index + 1}`}
        </button>
      ))}
    </div>
  </div>
)}

                <button
                    type="button"
                    className="add-to-cart-button"
                    disabled={
                        !variant ||
                        variant.price == null ||
                        !Number.isFinite(Number(variant.price)) ||
                        Number(variant.price) < 0
                    }
                    onClick={() => onAddToCart(product, variant)}
                >
                    🛒 Dodaj do koszyka
                </button>

                <p>
                    Kategoria: {product.category}
                </p>
                </div>
            </div>
        </section>
    );
}

export default ProductDetails; 