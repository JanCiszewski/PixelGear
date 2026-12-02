import { useEffect, useState } from "react";

const CART_STORAGE_KEY = "pixelgear-cart";

function getInitialCart() {
  try {
    const savedCart = localStorage.getItem(CART_STORAGE_KEY);

    if (!savedCart) {
      return [];
    }

    const parsedCart = JSON.parse(savedCart);

    if (!Array.isArray(parsedCart)) {
      return [];
    }

    return parsedCart
      .filter((item) => {
        return (
          item !== null &&
          typeof item === "object" &&
          typeof item.cartItemId === "string" &&
          typeof item.productId === "string" &&
          typeof item.variantId === "string" &&
          typeof item.name === "string" &&
          Number.isFinite(item.price) &&
          item.price >= 0 &&
          Number.isInteger(item.quantity) &&
          item.quantity > 0
        );
      })
      .map((item) => {
        const stock =
          Number.isInteger(item.stock) && item.stock >= 0 ? item.stock : null;

        return {
          ...item,
          stock,
          quantity:
            stock === null ? item.quantity : Math.min(item.quantity, stock),
        };
      })
      .filter((item) => item.quantity > 0);
  } catch (error) {
    console.error("Nie udało się odczytać koszyka:", error);
    return [];
  }
}

export function useCart() {
  const [cartItems, setCartItems] = useState(getInitialCart);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch (error) {
      console.error("Nie udało się zapisać koszyka:", error);
    }
  }, [cartItems]);

  function addToCart(product, variant) {
    if (!product?._id || !variant) {
      return;
    }

    const price = Number(variant.price);

    if (!Number.isFinite(price) || price < 0) {
      return;
    }

    const stock =
      Number.isInteger(variant.stock) && variant.stock >= 0
        ? variant.stock
        : null;

    if (stock === 0) {
      return;
    }

    const productId = String(product._id);
    const variantId = String(variant._id ?? "default");
    const cartItemId = `${productId}-${variantId}`;

    setCartItems((previousItems) => {
      const existingItem = previousItems.find(
        (item) => item.cartItemId === cartItemId,
      );

      if (existingItem) {
        const maxQuantity = stock ?? existingItem.stock;

        return previousItems.map((item) => {
          if (item.cartItemId !== cartItemId) {
            return item;
          }

          return {
            ...item,
            price,
            stock: maxQuantity,
            quantity:
              maxQuantity === null
                ? item.quantity + 1
                : Math.min(item.quantity + 1, maxQuantity),
          };
        });
      }

      return [
        ...previousItems,
        {
          cartItemId,
          productId,
          variantId,
          name: product.name,
          price,
          color: variant.color ?? null,
          stock,
          quantity: 1,
        },
      ];
    });
  }

  function removeFromCart(cartItemId) {
    setCartItems((previousItems) =>
      previousItems.filter((item) => item.cartItemId !== cartItemId),
    );
  }

  function changeQuantity(cartItemId, quantity) {
    if (!Number.isInteger(quantity)) {
      return;
    }

    setCartItems((previousItems) => {
      if (quantity < 1) {
        return previousItems.filter((item) => item.cartItemId !== cartItemId);
      }

      return previousItems
        .map((item) => {
          if (item.cartItemId !== cartItemId) {
            return item;
          }

          return {
            ...item,
            quantity:
              item.stock === null ? quantity : Math.min(quantity, item.stock),
          };
        })
        .filter((item) => item.quantity > 0);
    });
  }

  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);

  const cartTotal = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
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
