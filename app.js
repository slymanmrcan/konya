/**
 * Konya Ziyaret Rehberi — Sade & Tek Akış Mantığı
 */

(() => {
  const places = window.KONYA_PLACES || [];
  const routes = window.KONYA_ROUTES || [];
  const themeKey = 'konya-ziyaret-theme-v1';

  const state = {
    filter: 'all',
    query: ''
  };

  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];

  const placesList = $('#placesList');
  const emptyState = $('#emptyState');
  const searchInput = $('#searchInput');
  const searchClearBtn = $('#searchClearBtn');
  const dialog = $('#detailDialog');
  const dialogBody = $('#dialogBody');

  const escapeHtml = (value = '') => String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');

  const mapsSearchUrl = (query) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

  function routeUrl(ids) {
    const routePlaces = ids.map(id => places.find(p => p.id === id)).filter(Boolean);
    if (routePlaces.length === 0) return '#';
    if (routePlaces.length === 1) return mapsSearchUrl(routePlaces[0].mapsQuery);
    const origin = routePlaces[0].mapsQuery;
    const destination = routePlaces.at(-1).mapsQuery;
    const waypoints = routePlaces.slice(1, -1).map(p => p.mapsQuery).join('|');
    const waypointsParam = waypoints ? `&waypoints=${encodeURIComponent(waypoints)}` : '';
    return `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}${waypointsParam}`;
  }

  // Filtrelenmiş Liste
  function getFilteredPlaces() {
    const query = state.query.trim().toLocaleLowerCase('tr-TR');
    
    return places.filter(place => {
      const filterPass = state.filter === 'all' || place.route === state.filter;
      if (!filterPass) return false;
      if (!query) return true;
      const haystack = `${place.name} ${place.person} ${place.area} ${place.type} ${place.short} ${place.detail} ${place.note || ''} ${place.address}`.toLocaleLowerCase('tr-TR');
      return haystack.includes(query);
    });
  }

  // Ziyaret Kartlarını Render Etme (Tek Sütun Ferah Liste)
  function renderPlaces() {
    const list = getFilteredPlaces();
    emptyState.hidden = list.length > 0;
    
    const countLabel = $('#placesResultCount');
    if (countLabel) {
      countLabel.textContent = `${list.length} durak listeleniyor`;
    }

    placesList.innerHTML = list.map(place => {
      return `
        <article class="place-item-card" data-id="${place.id}">
          <div class="card-top-row">
            <span class="tag">${escapeHtml(place.type)}</span>
            ${place.featured ? '<span class="tag featured">✦ Ana Durak</span>' : ''}
            <span class="tag">📍 ${escapeHtml(place.area)}</span>
          </div>

          <h3 class="card-title">${escapeHtml(place.name)}</h3>
          <p class="card-person">${escapeHtml(place.person)}</p>
          <p class="card-desc">${escapeHtml(place.short)}</p>

          <div class="card-location">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
              <circle cx="12" cy="10" r="3"></circle>
            </svg>
            <span>${escapeHtml(place.address)}</span>
          </div>

          <div class="card-actions-row">
            <a class="btn-map" href="${mapsSearchUrl(place.mapsQuery)}" target="_blank" rel="noopener noreferrer">
              <span>📍 Google Maps'te Aç</span>
            </a>
            <button class="btn-detail" type="button" data-detail="${place.id}">
              <span>📖 Detay & Bilgi</span>
            </button>
          </div>
        </article>`;
    }).join('');

    updateCounts();
  }

  // Rotaları Render Etme
  function renderRoutes() {
    const routesList = $('#routesList');
    if (!routesList) return;

    routesList.innerHTML = routes.map((route, index) => {
      const steps = route.ids.map(id => places.find(p => p.id === id)).filter(Boolean);
      return `
        <article class="route-card">
          <div class="route-head">
            <div>
              <h3>${String(index + 1).padStart(2, '0')}. ${escapeHtml(route.title)}</h3>
              <p>${escapeHtml(route.subtitle)}</p>
            </div>
            <span class="route-mode">${escapeHtml(route.mode)}</span>
          </div>

          <ol class="route-ol">
            ${steps.map(p => `
              <li>
                <strong>${escapeHtml(p.name)}</strong>
                <span>(${escapeHtml(p.person)})</span>
              </li>
            `).join('')}
          </ol>

          <a class="route-btn" href="${routeUrl(route.ids)}" target="_blank" rel="noopener noreferrer">
            <span>${steps.length <= 1 ? '📍 Konumu Haritada Gör ↗' : '🗺️ Google Maps\'te Tüm Rotayı Başlat ↗'}</span>
          </a>
        </article>
      `;
    }).join('');
  }

  // Filtre Sayılarını Güncelleme
  function updateCounts() {
    const counts = {
      all: places.length,
      merkez: places.filter(p => p.route === 'merkez').length,
      mimari: places.filter(p => p.route === 'mimari').length,
      meram: places.filter(p => p.route === 'meram').length,
      ek: places.filter(p => p.route === 'ek').length,
      cevre: places.filter(p => p.route === 'cevre').length,
      rivayet: places.filter(p => p.route === 'rivayet').length
    };

    const map = {
      '#countAll': counts.all,
      '#countMerkez': counts.merkez,
      '#countMimari': counts.mimari,
      '#countMeram': counts.meram,
      '#countEk': counts.ek,
      '#countCevre': counts.cevre,
      '#countRivayet': counts.rivayet
    };

    Object.entries(map).forEach(([selector, val]) => {
      const el = $(selector);
      if (el) el.textContent = val;
    });
  }

  // Detay Modal Penceresi
  function openDetail(id) {
    const place = places.find(p => p.id === id);
    if (!place || !dialog || !dialogBody) return;

    const hasSafeSourceUrl = /^https?:\/\//i.test(place.sourceUrl || '');
    const sourceLinkHtml = hasSafeSourceUrl
      ? `<a class="btn-secondary-link" href="${escapeHtml(place.sourceUrl)}" target="_blank" rel="noopener noreferrer">
          <span>🏛️ ${escapeHtml(place.sourceLabel || 'Kaynak')} ↗</span>
        </a>`
      : '';

    dialogBody.innerHTML = `
      <div class="card-top-row">
        <span class="tag">${escapeHtml(place.type)}</span>
        ${place.featured ? '<span class="tag featured">✦ Ana Durak</span>' : ''}
        <span class="tag">📍 ${escapeHtml(place.area)}</span>
      </div>

      <h2>${escapeHtml(place.name)}</h2>
      <div class="modal-person">${escapeHtml(place.person)}</div>

      <p class="modal-detail">${escapeHtml(place.detail)}</p>

      ${place.note ? `<div class="modal-note"><strong>Not:</strong> ${escapeHtml(place.note)}</div>` : ''}

      <div class="modal-address"><strong>Adres:</strong> ${escapeHtml(place.address)}</div>

      <div class="modal-actions">
        <a class="btn-primary-link" href="${mapsSearchUrl(place.mapsQuery)}" target="_blank" rel="noopener noreferrer">
          <span>📍 Haritada Aç ↗</span>
        </a>
        ${sourceLinkHtml}
      </div>
    `;

    dialog.showModal();
  }

  function closeDetail() {
    if (dialog && dialog.open) dialog.close();
  }

  // Tema Yönetimi
  function initTheme() {
    const saved = localStorage.getItem(themeKey);
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const initialTheme = saved || (prefersDark ? 'dark' : 'light');
    
    document.documentElement.dataset.theme = initialTheme;

    const toggleBtn = $('#themeToggle');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        const current = document.documentElement.dataset.theme;
        const next = current === 'dark' ? 'light' : 'dark';
        document.documentElement.dataset.theme = next;
        localStorage.setItem(themeKey, next);
      });
    }
  }

  // Olay Dinleyicileri
  function bindEvents() {
    // Arama
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        state.query = e.target.value;
        if (searchClearBtn) searchClearBtn.hidden = !state.query;
        renderPlaces();
      });
    }

    if (searchClearBtn) {
      searchClearBtn.addEventListener('click', () => {
        state.query = '';
        searchInput.value = '';
        searchClearBtn.hidden = true;
        renderPlaces();
        searchInput.focus();
      });
    }

    // Filtre Butonları
    $$('.pill-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        $$('.pill-btn').forEach(b => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        state.filter = btn.dataset.filter || 'all';
        renderPlaces();
      });
    });

    // Filtre Sıfırla
    const resetFiltersBtn = $('#resetFiltersBtn');
    if (resetFiltersBtn) {
      resetFiltersBtn.addEventListener('click', () => {
        state.query = '';
        state.filter = 'all';
        if (searchInput) searchInput.value = '';
        if (searchClearBtn) searchClearBtn.hidden = true;
        $$('.pill-btn').forEach(b => b.classList.toggle('is-active', b.dataset.filter === 'all'));
        renderPlaces();
      });
    }

    // Detay Tıklaması
    placesList.addEventListener('click', (e) => {
      const detailBtn = e.target.closest('[data-detail]');
      if (detailBtn) {
        openDetail(detailBtn.dataset.detail);
      }
    });

    // Modal Kapatma
    const closeBtn = $('#dialogCloseBtn');
    if (closeBtn) closeBtn.addEventListener('click', closeDetail);
    if (dialog) {
      dialog.addEventListener('click', (e) => {
        if (e.target === dialog) closeDetail();
      });
    }
  }

  // PWA Service Worker
  function registerServiceWorker() {
    if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('./sw.js?v=6').catch(() => {});
    }
  }

  // Başlat
  initTheme();
  bindEvents();
  renderRoutes();
  renderPlaces();
  registerServiceWorker();
})();
