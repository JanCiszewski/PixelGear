function Cart({
    items,
    total,
    onBack,
    onRemove,
    onChangeQuantity,
  }) {
    return (
      <section className="cart-page">
        <button
          type="button"
          className="cart-back-button"
          onClick={onBack}
        >
          ← Wróć do sklepu
        </button>
  
        <h1>Twój koszyk</h1>
        <p className="cart-subtitle">
          Sprawdź wybrane produkty gamingowe.
        </p>
  
        {items.length === 0 ? (
          <div className="cart-empty">
            <p>Twój koszyk jest pusty.</p>
            <button type="button" onClick={onBack}>
              Przejdź do produktów
            </button>
          </div>
        ) : (
          <div className="cart-layout">
            <div className="cart-items">
              {items.map((item) => (
                <article
                  key={item.cartItemId}
                  className="cart-item"
                >
                  <div className="cart-item-info">
                    <h2>{item.name}</h2>
  
                    {item.color && (
                      <p>Kolor: {item.color}</p>
                    )}
  
                    <p>{item.price.toFixed(2)} zł / szt.</p>
                  </div>
  
                  <div className="cart-item-actions">
                    <div className="cart-quantity">
                      <button
                        type="button"
                        aria-label={`Zmniejsz ilość ${item.name}`}
                        onClick={() =>
                          onChangeQuantity(
                            item.cartItemId,
                            item.quantity - 1
                          )
                        }
                      >
                        −
                      </button>
  
                      <span>{item.quantity}</span>
  
                      <button
                        type="button"
                        aria-label={`Zwiększ ilość ${item.name}`}
                        onClick={() =>
                          onChangeQuantity(
                            item.cartItemId,
                            item.quantity + 1
                          )
                        }
                      >
                        +
                      </button>
                    </div>
  
                    <strong>
                      {(item.price * item.quantity).toFixed(2)} zł
                    </strong>
  
                    <button
                      type="button"
                      className="cart-remove"
                      onClick={() => onRemove(item.cartItemId)}
                    >
                      Usuń
                    </button>
                  </div>
                </article>
              ))}
            </div>
  
            <aside className="cart-summary">
              <h2>Podsumowanie</h2>
  
              <div className="cart-summary-row">
                <span>Produkty</span>
                <strong>{total.toFixed(2)} zł</strong>
              </div>
  
              <div className="cart-summary-row">
                <span>Dostawa</span>
                <span>Nieobliczona</span>
              </div>
  
              <div className="cart-summary-total">
                <span>Razem</span>
                <strong>{total.toFixed(2)} zł</strong>
              </div>
  
              <button
                type="button"
                className="cart-checkout"
                onClick={() =>
                  window.alert(
                    'PixelGear to projekt demonstracyjny. Składanie zamówień nie jest dostępne.'
                  )
                }
              >
                Przejdź do zamówienia
              </button>
  
              <p className="cart-demo-notice">
                Sklep demonstracyjny — bez prawdziwych płatności.
              </p>
            </aside>
          </div>
        )}
      </section>
    );
  }
  
  export default Cart;