const API_URL = '/api/regions';


let localRegions = [
    { id: 1, name: 'Львівська', group: 'west', facts: ['Культурний центр'], pop: 1200 },
    { id: 2, name: 'Івано-Франківська', group: 'west', facts: ['Карпати', 'туризм'], pop: 560 },
    { id: 3, name: 'Київська', group: 'center', facts: ['Столиця', 'історія'], pop: 1800 },
    { id: 4, name: 'Дніпропетровська', group: 'east', facts: ['промисловість'], pop: 3000 },
    { id: 5, name: 'Одеська', group: 'south', facts: ['Море', 'порт'], pop: 2400 },
    { id: 6, name: 'Харківська', group: 'east', facts: ['наука', 'університети'], pop: 2700 },
];

// DOM
const cardsRoot = document.getElementById('cards');
const searchInput = document.getElementById('search');
const filterSelect = document.getElementById('filter');
const clearBtn = document.getElementById('clear');
const countEl = document.getElementById('count');
document.getElementById('year').textContent = new Date().getFullYear();

// Форма DOM
const regionForm = document.getElementById('regionForm');
const rId = document.getElementById('r-id');
const rName = document.getElementById('r-name');
const rGroup = document.getElementById('r-group');
const rPop = document.getElementById('r-pop');
const rFacts = document.getElementById('r-facts');
const addBtn = document.getElementById('addBtn');
const updateBtn = document.getElementById('updateBtn');
const cancelEdit = document.getElementById('cancelEdit');
const formError = document.getElementById('formError');

let regions = [];

// --- Асинхронні HTTP функції (GET, POST, PUT, DELETE) ---
async function apiGetAll() {
    try {
        const res = await fetch(API_URL);
        if (!res.ok) throw new Error('Network response not ok');
        const data = await res.json();
        return data;
    } catch (err) {
        console.warn('GET failed, using local fallback', err);
        return null;
    }
}

async function apiCreate(item) {
    try {
        const res = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(item)
        });
        if (!res.ok) throw new Error('Create failed');
        return await res.json();
    } catch (err) {
        console.warn('POST failed, simulating create locally', err);
        const id = Math.max(0, ...localRegions.map(r => r.id)) + 1;
        const created = { ...item, id };
        localRegions.push(created);
        return created;
    }
}

async function apiUpdate(id, item) {
    try {
        const res = await fetch(`${API_URL}/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(item)
        });
        if (!res.ok) throw new Error('Update failed');
        return await res.json();
    } catch (err) {
        console.warn('PUT failed, simulating update locally', err);
        const idx = localRegions.findIndex(r => r.id === id);
        if (idx !== -1) {
            localRegions[idx] = { ...localRegions[idx], ...item, id };
            return localRegions[idx];
        }
        throw err;
    }
}

async function apiDelete(id) {
    try {
        const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
        if (!res.ok) throw new Error('Delete failed');
        return true;
    } catch (err) {
        console.warn('DELETE failed, simulating delete locally', err);
        localRegions = localRegions.filter(r => r.id !== id);
        return true;
    }
}

function render(list) {
    cardsRoot.innerHTML = '';
    if (!Array.isArray(list) || list.length === 0) {
        cardsRoot.innerHTML = '<p class="card">Нічого не знайдено.</p>';
        countEl.textContent = 0;
        return;
    }
    list.forEach(item => {
        const div = document.createElement('div');
        div.className = 'card';
        div.innerHTML = `
      <h3>${escapeHtml(item.name)}</h3>
      <div class="meta">Група: ${escapeHtml(item.group)} | Населення: ${escapeHtml(String(item.pop))} тис.</div>
      <p>${escapeHtml(item.facts.join(', '))}</p>
      <div style="margin-top:.5rem;display:flex;gap:.5rem;">
        <button class="btn edit" data-id="${item.id}">Редагувати</button>
        <button class="btn delete" data-id="${item.id}">Видалити</button>
      </div>
    `;
        cardsRoot.appendChild(div);
    });
    countEl.textContent = list.length;
    attachCardActions();
}


function escapeHtml(s) {
    if (!s && s !== 0) return '';
    return String(s)
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#039;');
}

function applyFilters() {
    const q = searchInput.value.trim().toLowerCase();
    const f = filterSelect.value;
    const result = regions.filter(r => {
        const g = (f === 'all') || (r.group === f);
        const s = (!q) || (r.name.toLowerCase().includes(q) || r.facts.join(' ').toLowerCase().includes(q));
        return g && s;
    });
    render(result);
}

function debounce(fn, delay = 300) {
    let t;
    return (...args) => {
        clearTimeout(t);
        t = setTimeout(() => fn(...args), delay);
    };
}

// --- Завантаження даних при старті ---
async function loadRegions() {
    const data = await apiGetAll();
    if (Array.isArray(data) && data.length) {
        regions = data.map(normalizeRegion);
    } else {
        regions = localRegions.map(normalizeRegion);
    }
    render(regions);
}


function normalizeRegion(r) {
    return {
        id: r.id,
        name: String(r.name || '').trim(),
        group: String(r.group || '').trim(),
        facts: Array.isArray(r.facts) ? r.facts.slice() : (String(r.facts || '').split(',').map(s => s.trim()).filter(Boolean)),
        pop: Number(r.pop) || 0
    };
}

// --- Валідація форми ---
function validateForm() {
    formError.style.display = 'none';
    const name = rName.value.trim();
    const group = rGroup.value;
    const pop = Number(rPop.value);

    if (!name) {
        showFormError('Назва обовʼязкова.');
        return false;
    }
    if (!group) {
        showFormError('Оберіть групу.');
        return false;
    }
    if (!Number.isFinite(pop) || pop <= 0) {
        showFormError('Населення має бути позитивним числом.');
        return false;
    }
    return true;
}

function showFormError(msg) {
    formError.textContent = msg;
    formError.style.display = 'block';
}

// --- Робота з формою: додати, редагувати, скасувати ---
regionForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const item = {
        name: rName.value.trim(),
        group: rGroup.value,
        pop: Number(rPop.value),
        facts: rFacts.value.split(',').map(s => s.trim()).filter(Boolean)
    };

    const idVal = rId.value;
    if (idVal) {
        const id = Number(idVal);
        const updated = await apiUpdate(id, item);
        regions = regions.map(r => r.id === id ? normalizeRegion(updated) : r);
        clearForm();
        render(regions);
    } else {
        const created = await apiCreate(item);
        regions.push(normalizeRegion(created));
        clearForm();
        render(regions);
    }
});

addBtn.addEventListener('click', () => {});

updateBtn.addEventListener('click', async () => {});

cancelEdit.addEventListener('click', () => {
    clearForm();
});
// очистити форму
function clearForm() {
    rId.value = '';
    rName.value = '';
    rGroup.value = '';
    rPop.value = '';
    rFacts.value = '';
    addBtn.style.display = '';
    updateBtn.style.display = 'none';
    cancelEdit.style.display = 'none';
    formError.style.display = 'none';
}

// --- дії на картках (редагувати / видалити) ---
function attachCardActions() {
    document.querySelectorAll('.card .edit').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = Number(e.currentTarget.dataset.id);
            startEdit(id);
        });
    });
    document.querySelectorAll('.card .delete').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            const id = Number(e.currentTarget.dataset.id);
            if (!confirm('Видалити регіон?')) return;
            await apiDelete(id);
            regions = regions.filter(r => r.id !== id);
            render(regions);
        });
    });
}

function startEdit(id) {
    const r = regions.find(x => x.id === id);
    if (!r) return;
    rId.value = r.id;
    rName.value = r.name;
    rGroup.value = r.group;
    rPop.value = r.pop;
    rFacts.value = r.facts.join(', ');
    addBtn.style.display = 'none';
    updateBtn.style.display = '';
    cancelEdit.style.display = '';
    rName.focus();
}

// --- Подія фільтрів і кнопки скидання ---
searchInput.addEventListener('input', debounce(applyFilters));
filterSelect.addEventListener('change', applyFilters);
clearBtn.addEventListener('click', () => { searchInput.value = '';
    filterSelect.value = 'all';
    applyFilters(); });

// --- Utility: escape для вставки у HTML (вже вище) ---

// Гамбургер-меню
const navToggle = document.getElementById('navToggle');
const navLinks = document.querySelector('.nav-links');

navToggle.addEventListener('click', () => {
    navLinks.classList.toggle('show');
});


navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
        navLinks.classList.remove('show');
    });
});


document.addEventListener('DOMContentLoaded', () => {
    loadRegions().then(() => {
        applyFilters();
    });
});