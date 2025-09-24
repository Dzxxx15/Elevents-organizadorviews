// js/relatorios.js
document.addEventListener('DOMContentLoaded', () => {
  const STORAGE_KEY = 'reports_v1';
  const titleEl = document.getElementById('reportTitle');
  const dateEl = document.getElementById('reportDate');
  const descEl = document.getElementById('reportDesc');
  const fileEl = document.getElementById('reportFile');
  const addBtn = document.getElementById('addReportBtn');
  const tbody = document.querySelector('#reportsTable tbody');

  function load() {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  }
  function save(arr) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(arr));
  }

  function render() {
    const arr = load();
    tbody.innerHTML = '';
    if (!arr.length) {
      tbody.innerHTML = '<tr><td colspan="5">Nenhum relatório adicionado.</td></tr>';
      return;
    }
    arr.forEach(item => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${escapeHtml(item.title)}</td>
        <td>${item.date || ''}</td>
        <td>${escapeHtml(item.desc || '')}</td>
        <td>${item.fileName ? `<button class="action-download" data-id="${item.id}">Baixar</button>` : '-'}</td>
        <td>
          <button class="action-delete" data-id="${item.id}">Remover</button>
        </td>
      `;
      tbody.appendChild(tr);
    });
  }

  function escapeHtml(s = '') {
    return String(s).replace(/[&<>"']/g, function(m){
      return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[m];
    });
  }

  tbody.addEventListener('click', (e) => {
    const id = e.target.dataset.id;
    if (e.target.classList.contains('action-delete')) {
      if (!id) return;
      if (confirm('Remover este relatório?')) {
        const arr = load().filter(r => r.id !== Number(id));
        save(arr);
        render();
      }
    } else if (e.target.classList.contains('action-download')) {
      const arr = load();
      const item = arr.find(r => r.id === Number(id));
      if (!item || !item.fileData) {
        alert('Arquivo não encontrado.');
        return;
      }
      // cria link para download
      const a = document.createElement('a');
      a.href = item.fileData;
      a.download = item.fileName || 'relatorio';
      document.body.appendChild(a);
      a.click();
      a.remove();
    }
  });

  addBtn.addEventListener('click', async () => {
    const title = titleEl.value.trim();
    if (!title) { alert('Informe o título do relatório.'); return; }
    const date = dateEl.value;
    const desc = descEl.value.trim();
    const file = fileEl.files[0];

    let fileData = null, fileName = null;
    if (file) {
      fileName = file.name;
      try {
        fileData = await readFileAsDataURL(file);
      } catch (err) {
        console.error(err);
        alert('Erro ao ler o arquivo.');
        return;
      }
    }

    const arr = load();
    arr.unshift({
      id: Date.now(),
      title,
      date,
      desc,
      fileName,
      fileData
    });
    save(arr);

    // limpar campos
    titleEl.value = '';
    dateEl.value = '';
    descEl.value = '';
    fileEl.value = '';
    render();
  });

  function readFileAsDataURL(file) {
    return new Promise((res, rej) => {
      const fr = new FileReader();
      fr.onload = () => res(fr.result);
      fr.onerror = rej;
      fr.readAsDataURL(file);
    });
  }

  render();
});
