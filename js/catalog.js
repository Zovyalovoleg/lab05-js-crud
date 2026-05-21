const catalog = {
  pageSize: 5,
  currentPage: 1,
  sortBy: 'title',
  searchQuery: '',
  filterByPrice: 'all',

  fallbackItems: [
    {
      id: 1,
      title: 'Landing Page для курсів',
      description: 'Одинсторінковий сайт з адаптивною версткою для онлайн-школи.',
      category: 'Frontend',
      tags: ['Frontend', 'UX'],
      price: 1800,
    },
    {
      id: 2,
      title: 'CRM для студентів',
      description: 'Система управління заявками та студентською інформацією.',
      category: 'Backend',
      tags: ['Backend', 'Процеси'],
      price: 2500,
    },
    {
      id: 3,
      title: 'Мобільний додаток',
      description: 'Програма для швидкого обліку завдань та нагадувань.',
      category: 'Mobile',
      tags: ['Mobile', 'UI'],
      price: 3000,
    },
    {
      id: 4,
      title: 'Інтернет-магазин',
      description: 'Онлайн-магазин із каталогом товарів і кошиком покупок.',
      category: 'E-commerce',
      tags: ['E-commerce', 'Оплата'],
      price: 2200,
    },
    {
      id: 5,
      title: 'API для аналітики',
      description: 'REST API для збирання та аналізу поведінки користувачів.',
      category: 'API',
      tags: ['API', 'Дані'],
      price: 1500,
    },
    {
      id: 6,
      title: 'Блог про подорожі',
      description: 'Креативний блог з маршрутами, фото і порадами мандрівникам.',
      category: 'Content',
      tags: ['Content', 'Story'],
      price: 900,
    },
  ],

  init() {
    this.listElement = document.querySelector('#item-list');
    this.searchInput = document.querySelector('#search-input');
    this.sortSelect = document.querySelector('#sort-select');
    this.filterSelect = document.querySelector('#filter-select');
    this.prevButton = document.querySelector('#prev-page');
    this.nextButton = document.querySelector('#next-page');
    this.pageInfo = document.querySelector('#page-info');
    this.table = document.querySelector('.item-table');

    this.searchInput?.addEventListener('input', () => {
      this.searchQuery = this.searchInput.value.trim();
      this.currentPage = 1;
      this.render();
    });

    this.sortSelect?.addEventListener('change', () => {
      this.sortBy = this.sortSelect.value;
      this.render();
    });

    this.filterSelect?.addEventListener('change', () => {
      this.filterByPrice = this.filterSelect.value;
      this.currentPage = 1;
      this.render();
    });

    this.prevButton?.addEventListener('click', () => {
      if (this.currentPage > 1) {
        this.currentPage -= 1;
        this.render();
      }
    });

    this.nextButton?.addEventListener('click', () => {
      if (this.currentPage < this.totalPages) {
        this.currentPage += 1;
        this.render();
      }
    });

    this.loadItems();
  },

  async loadItems() {
    setLoading(true);
    clearMessage();

    try {
      this.allItems = await getItems();
      this.currentPage = 1;
      this.render();
    } catch (error) {
      showError(`Не вдалося підключитися до API. Показано локальні дані.`);
      this.allItems = this.fallbackItems;
      this.currentPage = 1;
      this.render();
    } finally {
      setLoading(false);
    }
  },

  applyFilters() {
    let items = Array.isArray(this.allItems) ? [...this.allItems] : [];

    if (this.searchQuery) {
      const query = this.searchQuery.toLowerCase();
      items = items.filter(item => {
        return item.title.toLowerCase().includes(query)
          || item.description.toLowerCase().includes(query);
      });
    }

    if (this.filterByPrice !== 'all') {
      items = items.filter(item => {
        const price = Number(item.price);
        if (this.filterByPrice === 'budget') {
          return price <= 5000;
        }
        if (this.filterByPrice === 'medium') {
          return price > 5000 && price <= 15000;
        }
        if (this.filterByPrice === 'premium') {
          return price > 15000;
        }
        return true;
      });
    }

    return items.sort((a, b) => {
      if (this.sortBy === 'priceAsc') {
        return a.price - b.price;
      }
      if (this.sortBy === 'priceDesc') {
        return b.price - a.price;
      }
      return a.title.localeCompare(b.title, 'uk');
    });
  },

  render() {
    const filteredItems = this.applyFilters();

    if (!Array.isArray(filteredItems) || filteredItems.length === 0) {
      if (Array.isArray(this.allItems) && this.allItems.length === 0) {
        showEmpty('Каталог порожній. Додайте перший елемент.');
      } else {
        showEmpty('За запитом нічого не знайдено.');
      }
      this.renderTable([]);
      return;
    }

    this.totalPages = Math.max(1, Math.ceil(filteredItems.length / this.pageSize));
    if (this.currentPage > this.totalPages) {
      this.currentPage = this.totalPages;
    }

    const start = (this.currentPage - 1) * this.pageSize;
    const visibleItems = filteredItems.slice(start, start + this.pageSize);
    this.renderTable(visibleItems);
    this.updatePagination(filteredItems.length);
  },

  renderTable(items) {
    if (!this.listElement) return;

    this.listElement.innerHTML = items
      .map(item => {
        const tags = Array.isArray(item.tags) && item.tags.length > 0
          ? item.tags
          : [item.category || 'Проект'];

        return `
        <article class="project-card">
          <div class="project-card-header">
            <div>
              <h3 class="project-card-title">${item.title}</h3>
              <div class="project-card-meta">
                ${tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
              </div>
            </div>
            <p class="project-price">${Number(item.price).toFixed(0)} грн</p>
          </div>
          <p class="project-description">${item.description}</p>
          <div class="card-actions">
            <a class="button button-secondary" href="item-details.html?id=${item.id}">Деталі</a>
            <a class="button button-secondary" href="item-form.html?id=${item.id}">Редагувати</a>
            <button class="button button-danger" data-action="delete" data-id="${item.id}">Видалити</button>
          </div>
        </article>
      `;
      })
      .join('');
  },

  updatePagination(totalItems) {
    if (!this.pageInfo || !this.prevButton || !this.nextButton) return;

    this.pageInfo.textContent = `Сторінка ${this.currentPage} з ${this.totalPages} (${totalItems} елементів)`;
    this.prevButton.disabled = this.currentPage <= 1;
    this.nextButton.disabled = this.currentPage >= this.totalPages;
  },

  async onDelete(event) {
    const id = event.target.dataset.id;
    const confirmed = window.confirm('Ви справді бажаєте видалити цей елемент?');
    if (!confirmed) return;

    setLoading(true);
    clearMessage();

    try {
      await deleteItem(id);
      showSuccess('Елемент успішно видалено.');
      await this.loadItems();
    } catch (error) {
      showError(`Помилка видалення: ${error.message}`);
    } finally {
      setLoading(false);
    }
  },
};
