import { useEffect, useMemo, useState } from "react";
import { getProducts, getProductBySlug } from "../services/productsApi";
import { normalizeProduct } from "../services/productAdapter";

const STORAGE_KEY = "pixelgear-admin-demo-v1";
const MAX_API_PAGES = 50;

function readChanges() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");

    if (!parsed || typeof parsed !== "object") {
      return { upserts: [], deletedIds: [] };
    }

    return {
      upserts: Array.isArray(parsed.upserts)
        ? parsed.upserts.filter(
            (product) => product && typeof product._id === "string",
          )
        : [],
      deletedIds: Array.isArray(parsed.deletedIds)
        ? parsed.deletedIds.filter((id) => typeof id === "string")
        : [],
    };
  } catch (error) {
    console.error("Nie udało się odczytać lokalnych zmian katalogu:", error);
    return { upserts: [], deletedIds: [] };
  }
}

async function getAllApiProducts() {
  const firstPage = await getProducts(1, "all");
  const totalPages = Math.max(1, Number(firstPage.totalPages) || 1);

  if (totalPages > MAX_API_PAGES) {
    throw new Error("Katalog jest za duży dla trybu demonstracyjnego.");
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

        return normalizeProduct(details.product ?? product, details.variants);
      } catch (error) {
        console.error("Nie udało się pobrać wariantów:", product.name, error);

        return normalizeProduct(product, product.variants);
      }
    }),
  );
}

export function useDemoCatalog() {
  const [baseProducts, setBaseProducts] = useState([]);
  const [changes, setChanges] = useState(readChanges);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;

    getAllApiProducts()
      .then((products) => {
        if (active) {
          setBaseProducts(products);
          setError(null);
        }
      })
      .catch((cause) => {
        if (active) {
          setError(cause.message);
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(changes));
    } catch (cause) {
      console.error("Nie udało się zapisać lokalnego katalogu:", cause);
    }
  }, [changes]);

  const products = useMemo(() => {
    const removed = new Set(changes.deletedIds);

    const replacements = new Map(
      changes.upserts.map((product) => [product._id, product]),
    );

    const apiIds = new Set(baseProducts.map((product) => String(product._id)));

    const locallyAdded = changes.upserts.filter(
      (product) => !apiIds.has(product._id) && !removed.has(product._id),
    );

    const fromApi = baseProducts
      .filter((product) => !removed.has(String(product._id)))
      .map((product) => replacements.get(String(product._id)) ?? product);

    return [...locallyAdded, ...fromApi];
  }, [baseProducts, changes]);

  function saveProduct(product) {
    const id = String(product._id ?? `demo-${crypto.randomUUID()}`);

    const savedProduct = {
      ...product,
      _id: id,
      slug: product.slug || `demo-${id}`,
      variants: product.variants.map((variant) => ({
        ...variant,
        _id: String(variant._id ?? `demo-${crypto.randomUUID()}`),
      })),
    };

    setChanges((previous) => ({
      upserts: [
        ...previous.upserts.filter((item) => item._id !== id),
        savedProduct,
      ],
      deletedIds: previous.deletedIds.filter((item) => item !== id),
    }));
  }

  function deleteProduct(id) {
    const key = String(id);

    setChanges((previous) => ({
      upserts: previous.upserts.filter((item) => item._id !== key),
      deletedIds: [...new Set([...previous.deletedIds, key])],
    }));
  }

  function resetChanges() {
    setChanges({ upserts: [], deletedIds: [] });
  }

  return {
    products,
    saveProduct,
    deleteProduct,
    resetChanges,
    hasLocalChanges:
      changes.upserts.length > 0 || changes.deletedIds.length > 0,
    isLoading,
    error,
  };
}
