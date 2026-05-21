const formPage = {
  init() {
    this.form = document.querySelector('#item-form');
    this.idField = document.querySelector('#item-id');
    this.titleField = document.querySelector('#title');
    this.descriptionField = document.querySelector('#description');
    this.priceField = document.querySelector('#price');

    this.form.addEventListener('submit', event => this.onSubmit(event));

    const itemId = new URLSearchParams(window.location.search).get('id');
    if (itemId) {
      this.loadItem(itemId);
    }
  },

  async loadItem(id) {
    setLoading(true);
    clearMessage();

    try {
      const item = await getItemById(id);
      this.idField.value = item.id;
      this.titleField.value = item.title;
      this.descriptionField.value = item.description;
      this.priceField.value = item.price;
    } catch (error) {
      showError(`Помилка завантаження елемента: ${error.message}`);
    } finally {
      setLoading(false);
    }
  },

  async onSubmit(event) {
    event.preventDefault();
    clearMessage();

    const item = {
      title: this.titleField.value.trim(),
      description: this.descriptionField.value.trim(),
      price: Number(this.priceField.value),
    };

    if (!item.title || !item.description || Number.isNaN(item.price) || item.price <= 0) {
      showError('Будь ласка, заповніть всі поля коректно.');
      return;
    }

    const existingId = this.idField.value;
    setLoading(true);
    try {
      if (existingId) {
        await updateItem(existingId, item);
        showSuccess('Елемент оновлено. Поверніться до каталогу.');
      } else {
        await createItem(item);
        showSuccess('Новий елемент додано.');
        this.form.reset();
      }
    } catch (error) {
      showError(`Помилка збереження: ${error.message}`);
    } finally {
      setLoading(false);
    }
  },
};
