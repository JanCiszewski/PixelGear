import { useState } from 'react';

const CART_STORAGE_KEY = 'pixelgear-cart';

function getInitialCart() {
  try {
    const savedCart = localStorage.getItem(CART_STORAGE_KEY);

    if (!savedCart) {
      return [];
    }

    const parsedCart = JSON.parse(savedCart);

    return Array.isArray(parsedCart) ? parsedCart : [];
  } catch {
    return [];
  }
}

export function useCart() {
  const [cartItems, setCartItems] = useState(getInitialCart);

  function updateCart(updater) {
    setCartItems((previousItems) => {
      const updatedItems = updater(previousItems);

      localStorage.setItem(
        CART_STORAGE_KEY,
        JSON.stringify(updatedItems)
      );

      return updatedItems;
    });
  }

  function addToCart(product, variant) {
    const variantId = variant?._id ?? 'default';
    const productId = product._id;

    const cartItemId = `${productId}-${variantId}`;

    updateCart((previousItems) => {
      const existingItem = previousItems.find(
        (item) => item.cartItemId === cartItemId
      );

      if (existingItem) {
        return previousItems.map((item) =>
          item.cartItemId === cartItemId
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [
        ...previousItems,
        {
          cartItemId,
          productId,
          variantId,
          name: product.name,
          price: Number(variant?.price ?? 0),
          color: variant?.color ?? null,
          quantity: 1,
        },
      ];
    });
  }

  function removeFromCart(cartItemId) {
    updateCart((previousItems) =>
      previousItems.filter(
        (item) => item.cartItemId !== cartItemId
      )
    );
  }

  function changeQuantity(cartItemId, quantity) {
    if (quantity < 1) {
      removeFromCart(cartItemId);
      return;
    }

    updateCart((previousItems) =>
      previousItems.map((item) =>
        item.cartItemId === cartItemId
          ? { ...item, quantity }
          : item
      )
    );
  }

  const cartCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const cartTotal = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  return {
    cartItems,
    cartCount,
    cartTotal,
    addToCart,
    removeFromCart,
    changeQuantity,
  };
}