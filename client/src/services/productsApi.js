const API_URL = '/api/products';

async function request(url) {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Błąd API: ${response.status}`);
  }

  return response.json();
}

export async function getProducts(page = 1, category = 'all') {
  const params = new URLSearchParams({
    page: String(page),
    limit: '12',
  });

  if (category !== 'all') {
    params.set('category', category);
  }

  return request(`${API_URL}?${params.toString()}`);
}

export async function searchProducts(query) {
  return request(
    `${API_URL}/search?q=${encodeURIComponent(query)}`
  );
}

export async function getProductBySlug(slug) {
  return request(
    `${API_URL}/${encodeURIComponent(slug)}`
  );
}