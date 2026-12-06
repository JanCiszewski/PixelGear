
const ADMIN_URL = "/api/admin";
const PRODUCTS_URL = "/api/products";

async function adminRequest(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const contentType = response.headers.get("content-type") || "";

  let data = null;

  if (contentType.includes("application/json")) {
    data = await response.json();
  } else {
    const text = await response.text();

    if (text) {
      data = { message: text };
    }
  }

  if (!response.ok) {
    const message =
      typeof data?.message === "string"
        ? data.message
        : response.status === 401
          ? "Nieprawidłowe dane logowania lub brak autoryzacji."
          : response.status === 403
            ? "Brak uprawnień administratora."
            : `Błąd serwera (${response.status}).`;

    const error = new Error(message);
    error.status = response.status;

    throw error;
  }

  return data;
}

export async function loginAdmin(username, password) {
  return adminRequest(`${ADMIN_URL}/login`, {
    method: "POST",
    body: JSON.stringify({
      login: username,
      password,
    }),
  });
}

export async function logoutAdmin() {
  return adminRequest(`${ADMIN_URL}/logout`, {
    method: "POST",
  });
}

export async function createAdminProduct(product) {
  return adminRequest(PRODUCTS_URL, {
    method: "POST",
    body: JSON.stringify(product),
  });
}

export async function updateAdminProduct(productId, product) {
  return adminRequest(
    `${PRODUCTS_URL}/${encodeURIComponent(productId)}`,
    {
      method: "PATCH",
      body: JSON.stringify(product),
    },
  );
}

export async function deleteAdminProduct(productId) {
  return adminRequest(
    `${PRODUCTS_URL}/${encodeURIComponent(productId)}`,
    {
      method: "DELETE",
    },
  );
}
