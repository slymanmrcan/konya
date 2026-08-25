(() => {
  const places = window.KONYA_PLACES || [];
  const routes = window.KONYA_ROUTES || [];
  const visitedKey = 'konya-ziyaret-visited-v1';
  const themeKey = 'konya-ziyaret-theme-v1';
  const state = {
    filter: 'all',
    query: '',
    visited: new Set(JSON.parse(localStorage.getItem(visitedKey) || '[]'))
  };

  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];
  const placesGrid = $('#placesGrid');
  const emptyState = $('#emptyState');
  const dialog = $('#detailDialog');
  const dialogContent = $('#dialogContent');

  const escapeHtml = (value = '') => String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');

  const mapsSearchUrl = (query) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

  function routeUrl(ids) {
    const routePlaces = ids.map(id => places.find(p => p.id === id)).filter(Boolean);
    if (routePlaces.length < 2) return '#';
    const origin = routePlaces[0].mapsQuery;
    const destination = routePlaces.at(-1).mapsQuery;
    const waypoints = routePlaces.slice(1, -1).map(p => p.mapsQuery).join('|');
    return `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}&waypoints=${encodeURIComponent(waypoints)}`;
  }

  function renderRoutes() {
    $('#routeGrid').innerHTML = routes.map((route, index) => {
      const steps = route.ids.map(id => places.find(p => p.id === id)).filter(Boolean);
      return `
        <article class="route-card">
          <div class="route-card-head">
            <div style="display:flex;gap:16px">
              <span class="route-number">0${index + 1}</span>
              <div><h3>${escapeHtml(route.title)}</h3><p>${escapeHtml(route.subtitle)}</p></div>
            </div>
            <span class="route-mode">${escapeHtml(route.mode)}</span>
          </div>
          <ol class="route-steps">${steps.map(p => `<li>${escapeHtml(p.name)}</li>`).join('')}</ol>
          <div class="route-actions">
            <a class="route-link" href="${routeUrl(route.ids)}" target="_blank" rel="noopener noreferrer">Google Maps’te rotayı aç ↗</a>
          </div>
        </article>`;
    }).join('');
  }

  function visiblePlaces() {
    const query = state.query.trim().toLocaleLowerCase('tr-TR');
    return places.filter(place => {
      const filterPass = state.filter === 'all'
        || (state.filter === 'visited' ? state.visited.has(place.id) : place.route === state.filter);
      if (!filterPass) return false;
      if (!query) return true;
      const haystack = `${place.name} ${place.person} ${place.area} ${place.type} ${place.short}`.toLocaleLowerCase('tr-TR');
      return haystack.includes(query);
    });
  }

  function renderPlaces() {
    const list = visiblePlaces();
    emptyState.hidden = list.length > 0;
    placesGrid.innerHTML = list.map(place => {
      const visited = state.visited.has(place.id);
      return `
        <article class="place-card ${visited ? 'is-visited' : ''}" data-id="${place.id}">
          <div class="card-top">
            <div>
              <div class="card-kicker">
                <span class="badge">${escapeHtml(place.type)}</span>
                ${place.featured ? '<span class="badge featured">Ana rota</span>' : ''}
              </div>
            </div>
            <button class="visit-toggle" type="button" data-visit="${place.id}" title="${visited ? 'Ziyaret işaretini kaldır' : 'Ziyaret edildi olarak işaretle'}" aria-label="${visited ? 'Ziyaret işaretini kaldır' : 'Ziyaret edildi olarak işaretle'}">${visited ? '✓' : '+'}</button>
          </div>
          <h3>${escapeHtml(place.name)}</h3>
          <p class="person">${escapeHtml(place.person)}</p>
          <p class="short">${escapeHtml(place.short)}</p>
          <div class="location-line">${escapeHtml(place.address)}</div>
          <div class="card-actions">
            <button type="button" data-detail="${place.id}">Detay</button>
            <a class="map-link" href="${mapsSearchUrl(place.mapsQuery)}" target="_blank" rel="noopener noreferrer">Konumu aç ↗</a>
          </div>
        </article>`;
    }).join('');
    updateProgress();
  }

  function updateProgress() {
    const count = state.visited.size;
    $('#visitedCount').textContent = count;
    $('#totalCount').textContent = places.length;
    $('#progressBar').style.width = `${places.length ? (count / places.length) * 100 : 0}%`;
  }

  function toggleVisited(id) {
    if (state.visited.has(id)) state.visited.delete(id);
    else state.visited.add(id);
    localStorage.setItem(visitedKey, JSON.stringify([...state.visited]));
    renderPlaces();
  }

  function openDetail(id) {
    const place = places.find(p => p.id === id);
    if (!place) return;
    const statusLabel = place.locationStatus === 'verified' ? 'Doğrulanmış konum bilgisi' : 'Haritada isimle arama';
    dialogContent.innerHTML = `
      <div class="dialog-body">
        <span class="badge ${place.featured ? 'featured' : ''}">${escapeHtml(place.type)}</span>
        <h2>${escapeHtml(place.name)}</h2>
        <div class="dialog-person">${escapeHtml(place.person)}</div>
        <p class="detail">${escapeHtml(place.detail)}</p>
        <p class="dialog-note">${escapeHtml(place.note)}</p>
        <div class="dialog-meta">
          <div><span>Bölge</span><strong>${escapeHtml(place.area)}</strong></div>
          <div><span>Konum durumu</span><strong>${escapeHtml(statusLabel)}</strong></div>
          <div style="grid-column:1/-1"><span>Adres / tarif</span><strong>${escapeHtml(place.address)}</strong></div>
        </div>
        <div class="dialog-links">
          <a href="${mapsSearchUrl(place.mapsQuery)}" target="_blank" rel="noopener noreferrer">Google Maps’te aç ↗</a>
          <a href="${escapeHtml(place.sourceUrl)}" target="_blank" rel="noopener noreferrer">Kaynağı gör ↗</a>
        </div>
      </div>`;
    dialog.showModal();
  }

  function initTheme() {
    const saved = localStorage.getItem(themeKey);
    if (saved) document.documentElement.dataset.theme = saved;
    $('#themeToggle').addEventListener('click', () => {
      const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = next;
      localStorage.setItem(themeKey, next);
    });
  }

  function bindEvents() {
    $('#searchInput').addEventListener('input', (event) => {
      state.query = event.target.value;
      renderPlaces();
    });
    $$('.filter-btn').forEach(btn => btn.addEventListener('click', () => {
      $$('.filter-btn').forEach(b => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      state.filter = btn.dataset.filter;
      renderPlaces();
    }));
    placesGrid.addEventListener('click', (event) => {
      const visit = event.target.closest('[data-visit]');
      const detail = event.target.closest('[data-detail]');
      if (visit) toggleVisited(visit.dataset.visit);
      if (detail) openDetail(detail.dataset.detail);
    });
    $('#dialogClose').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) dialog.close();
    });
  }

  $('#placeCount').textContent = places.length;
  $('#featuredCount').textContent = places.filter(p => p.featured).length;
  initTheme();
  renderRoutes();
  bindEvents();
  renderPlaces();
})();
