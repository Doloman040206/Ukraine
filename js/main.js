
// Регіони України
const regions = [
  { id: 1, name: 'Львівська', group: 'west', facts: ['Культурний центр'], pop: 1200 },
  { id: 2, name: 'Івано-Франківська', group: 'west', facts: ['Карпати', 'туризм'], pop: 560 },
  { id: 3, name: 'Київська', group: 'center', facts: ['Столиця', 'історія'], pop: 1800 },
  { id: 4, name: 'Дніпропетровська', group: 'east', facts: ['промисловість'], pop: 3000 },
  { id: 5, name: 'Одеська', group: 'south', facts: ['Море', 'порт'], pop: 2400 },
  { id: 6, name: 'Харківська', group: 'east', facts: ['наука', 'університети'], pop: 2700 },
];

const cardsRoot = document.getElementById('cards');
const searchInput = document.getElementById('search');
const filterSelect = document.getElementById('filter');
const clearBtn = document.getElementById('clear');
const countEl = document.getElementById('count');
document.getElementById('year').textContent = new Date().getFullYear();

// Картки
function render(list) {
  cardsRoot.innerHTML = '';
  if (list.length === 0) {
    cardsRoot.innerHTML = '<p class="card">Нічого не знайдено.</p>';
    countEl.textContent = 0;
    return;
  }
  list.forEach(item => {
    const div = document.createElement('div');
    div.className = 'card';
    div.innerHTML = `
      <h3>${item.name}</h3>
      <div class="meta">Група: ${item.group}</div>
      <p>${item.facts.join(', ')}</p>
    `;
    cardsRoot.appendChild(div);
  });
  countEl.textContent = list.length;
}

// Фільтр
function applyFilters() {
  const q = searchInput.value.trim().toLowerCase();
  const f = filterSelect.value;
  const result = regions.filter(r => {
    const g = f === 'all' || r.group === f;
    const s = !q || r.name.toLowerCase().includes(q) || r.facts.join(' ').toLowerCase().includes(q);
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

searchInput.addEventListener('input', debounce(applyFilters));
filterSelect.addEventListener('change', applyFilters);
clearBtn.addEventListener('click', () => { searchInput.value = ''; filterSelect.value = 'all'; applyFilters(); });

document.addEventListener('DOMContentLoaded', () => render(regions));