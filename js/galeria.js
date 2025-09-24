// js/galeria.js
document.addEventListener('DOMContentLoaded', () => {
  const STORAGE_KEY = 'galleryImages_v1';
  const filesInput = document.getElementById('galleryFiles');
  const captionInput = document.getElementById('galleryCaption');
  const addBtn = document.getElementById('addImagesBtn');
  const grid = document.getElementById('galleryGrid');

  function load() {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  }

  function save(arr) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(arr));
  }

  function render() {
    const items = load();
    grid.innerHTML = '';
    if (!items.length) {
      grid.innerHTML = '<p>Nenhuma imagem adicionada ainda.</p>';
      return;
    }
    items.forEach(item => {
      const card = document.createElement('div');
      card.className = 'thumb';
      card.innerHTML = `
        <img src="${item.data}" alt="${item.name}">
        <div class="meta">
          <div class="caption">${item.caption || item.name}</div>
          <button data-id="${item.id}">Remover</button>
        </div>
      `;
      grid.appendChild(card);
    });
  }

  function removeById(id) {
    const arr = load().filter(i => i.id !== id);
    save(arr);
    render();
  }

  grid.addEventListener('click', (e) => {
    if (e.target.tagName === 'BUTTON') {
      const id = e.target.dataset.id;
      if (!id) return;
      if (confirm('Remover essa imagem?')) removeById(Number(id));
    }
  });

  addBtn.addEventListener('click', async () => {
    const files = filesInput.files;
    const caption = captionInput.value.trim();
    if (!files || files.length === 0) {
      alert('Selecione ao menos uma imagem.');
      return;
    }

    const existing = load();
    const readers = Array.from(files).map((file, idx) => {
      return new Promise((res, rej) => {
        const fr = new FileReader();
        fr.onload = () => {
          res({
            id: Date.now() + idx,
            name: file.name,
            caption: caption,
            data: fr.result
          });
        };
        fr.onerror = rej;
        fr.readAsDataURL(file);
      });
    });

    try {
      const results = await Promise.all(readers);
      const merged = existing.concat(results);
      save(merged);
      filesInput.value = '';
      captionInput.value = '';
      render();
    } catch (err) {
      console.error(err);
      alert('Erro ao ler arquivos. Tente novamente.');
    }
  });

  render();
});
