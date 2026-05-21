function setStatus(type, text) {
  const container = document.querySelector('#status');
  if (!container) return;
  container.className = `page-status ${type}`;
  container.innerHTML = `<div class="message ${type}">${text}</div>`;
}

function clearMessage() {
  const container = document.querySelector('#status');
  if (!container) return;
  container.className = 'page-status';
  container.innerHTML = '';
}

function setLoading(isLoading = true) {
  if (!isLoading) {
    clearMessage();
    return;
  }
  setStatus('loading', 'Завантаження...');
}

function showError(text) {
  setStatus('error', text);
}

function showSuccess(text) {
  setStatus('success', text);
}

function showEmpty(text) {
  setStatus('empty', text);
}
