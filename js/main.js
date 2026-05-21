document.addEventListener('DOMContentLoaded', () => {
  const page = document.body.dataset.page;

  if (page === 'catalog') {
    initCatalogPage();
  }

  if (page === 'form') {
    initItemFormPage();
  }

  if (page === 'details') {
    initDetailsPage();
  }
});

function initCatalogPage() {
  catalog.init();
  initDeleteActions();
}

function initItemFormPage() {
  formPage.init();
}

function initDeleteActions() {
  const listContainer = document.querySelector('#item-list');
  if (!listContainer) return;

  listContainer.addEventListener('click', event => {
    if (event.target.matches('button[data-action="delete"]')) {
      catalog.onDelete(event);
    }
  });
}

async function initDetailsPage() {
  const container = document.querySelector('#details-container');
  if (!container) return;

  const itemId = new URLSearchParams(window.location.search).get('id');
  if (!itemId) {
    showError('ID елемента не передано у запиті.');
    return;
  }

  setLoading(true);
  clearMessage();

  try {
    const item = await getItemById(itemId);
    container.innerHTML = `
      <dl class="details-card">
        <dt>Назва</dt>
        <dd>${item.title}</dd>
        <dt>Опис</dt>
        <dd>${item.description}</dd>
        <dt>Ціна</dt>
        <dd>${Number(item.price).toFixed(2)}₴</dd>
        <dt>ID</dt>
        <dd>${item.id}</dd>
      </dl>
    `;
  } catch (error) {
    showError(`Помилка завантаження деталей: ${error.message}`);
  } finally {
    setLoading(false);
  }
}
