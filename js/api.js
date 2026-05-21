const API_URL = 'http://localhost:3000/items';

async function checkResponse(response) {
  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `HTTP error ${response.status}`);
  }
  return response.json();
}

async function getItems() {
  const response = await fetch(API_URL);
  return checkResponse(response);
}

async function getItemById(id) {
  const response = await fetch(`${API_URL}/${id}`);
  return checkResponse(response);
}

const getItem = getItemById; // backward compatibility

async function createItem(item) {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(item),
  });
  return checkResponse(response);
}

async function updateItem(id, item) {
  const response = await fetch(`${API_URL}/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(item),
  });
  return checkResponse(response);
}

async function deleteItem(id) {
  const response = await fetch(`${API_URL}/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) {
    throw new Error(`Unable to delete item ${id}`);
  }
  return true;
}
