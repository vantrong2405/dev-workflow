// Offline interactions for the film library and cinema demo.
(() => {
  const params = new URLSearchParams(location.search);
  const seatLimit = 6;
  const storageKey = 'vibe-ban-chieu-watchlist';
  const currency = new Intl.NumberFormat('vi-VN');
  const amount = value => currency.format(value) + ' ₫';
  const standalone = location.protocol === 'file:';
  let watchlist;

  function readWatchlist() {
    if (watchlist) return watchlist;
    try {
      const offlineState = standalone ? new URLSearchParams(location.hash.slice(1)).get('saved') : null;
      const saved = JSON.parse(offlineState ?? localStorage.getItem(storageKey));
      watchlist = new Map(Object.entries(saved ?? {}).filter(([, value]) => typeof value === 'boolean'));
    } catch {
      watchlist = new Map();
    }
    return watchlist;
  }

  function isSaved(element, id) {
    return readWatchlist().get(id) ?? element.hasAttribute('data-me-initial-saved');
  }

  function syncWatchlist() {
    for (const button of document.querySelectorAll('[data-me-save]')) {
      const saved = isSaved(button, button.dataset.meSave);
      button.setAttribute('aria-pressed', String(saved));
      button.querySelector('span').textContent = saved ? 'Đã lưu' : 'Lưu phim';
    }
    for (const shelf of document.querySelectorAll('[data-me-watchlist]')) refreshShelf(shelf);
    if (standalone && document.querySelector('[data-me-library]')) updateOfflineLinks();
  }

  function updateOfflineLinks() {
    const saved = readWatchlist();
    if (!saved.size) return;
    const fragment = new URLSearchParams({ saved: JSON.stringify(Object.fromEntries(saved)) }).toString();
    // File origins may isolate storage on every HTML page. Carry local overrides in the URL fragment.
    for (const link of document.querySelectorAll("a[href]")) {
      const url = new URL(link.getAttribute('href'), location.href);
      const lastSlash = url.pathname.lastIndexOf('/');
      const sameFolder = url.pathname.slice(0, lastSlash) === location.pathname.slice(0, location.pathname.lastIndexOf('/'));
      const target = url.pathname.slice(lastSlash + 1);
      if (url.protocol === 'file:' && sameFolder && target !== 'index.html' && target.endsWith('.html')) {
        link.href = target + url.search + '#' + fragment;
      }
    }
    try { history.replaceState(history.state, '', '#' + fragment); } catch { /* Links still carry the state. */ }
  }

  function normalize(text) {
    return text.toLocaleLowerCase('vi').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
  }

  function refreshShelf(shelf) {
    const filter = shelf.querySelector('[data-me-filter][aria-pressed="true"]')?.dataset.meFilter;
    const query = normalize(shelf.querySelector('[data-me-search]')?.value.trim() ?? '');
    let visible = 0;
    for (const film of shelf.querySelectorAll('[data-me-film]')) {
      const chosen = !shelf.hasAttribute('data-me-watchlist') || isSaved(film, film.dataset.meFilm);
      const matches = (!filter || film.dataset.category === filter)
        && (!query || normalize(film.querySelector('h3').textContent).includes(query));
      film.hidden = !(chosen && matches);
      if (!film.hidden) visible++;
    }
    shelf.querySelector('[data-me-empty]').hidden = visible > 0;
  }

  function changeShow(booking) {
    const showId = params.get('show');
    if (!showId) return;
    const shows = JSON.parse(booking.dataset.meShows);
    const selected = shows.find(show => !show.soldOut && show.id === showId);
    if (!selected) return;
    for (const field of booking.querySelectorAll('[data-me-show-field]')) {
      field.textContent = selected[field.dataset.meShowField];
    }
    const input = booking.querySelector('input[name="show"]');
    if (input) input.value = selected.id;
  }

  function syncSeats(form, changed) {
    let checked = [...form.querySelectorAll('input[name="seat"]:checked')].filter(seat => !seat.disabled);
    const overLimit = checked.length > seatLimit && changed?.checked;
    if (overLimit) {
      changed.checked = false;
      checked = checked.filter(seat => seat !== changed);
    }
    form.querySelector('[data-me-picked]').textContent = checked.map(seat => seat.value).join(', ') || 'Chưa chọn';
    form.querySelector('[data-me-total]').textContent = amount(checked.reduce((sum, seat) => sum + Number(seat.dataset.price), 0));
    form.querySelector('[data-me-seat-status]').textContent = overLimit ? 'Bạn đã chọn đủ 6 ghế.' : 'Chọn tối đa 6 ghế.';
    form.querySelector('button[type="submit"]').disabled = checked.length === 0;
  }

  function syncTicket(ticket) {
    if (!params.has('show') && !params.has('seat')) return;
    const selectedShow = JSON.parse(ticket.dataset.meShows).some(show => show.id === params.get('show') && !show.soldOut);
    const prices = JSON.parse(ticket.dataset.meSeatPrices);
    const picked = selectedShow
      ? [...new Set(params.getAll('seat'))].filter(seat => Object.hasOwn(prices, seat)).slice(0, seatLimit)
      : [];
    ticket.querySelector('[data-me-picked]').textContent = picked.join(', ') || 'Chưa chọn';
    ticket.querySelector('[data-me-total]').textContent = amount(picked.reduce((sum, seat) => sum + prices[seat], 0));
    if (!picked.length) ticket.querySelector('[data-me-ticket-note]').textContent = 'Chưa có ghế hợp lệ. Quay lại lịch chiếu để chọn ghế.';
  }

  function initialize() {
    syncWatchlist();
    for (const form of document.querySelectorAll('[data-me-seats]')) { changeShow(form); syncSeats(form); }
    for (const ticket of document.querySelectorAll('[data-me-ticket]')) { changeShow(ticket); syncTicket(ticket); }
  }

  document.addEventListener('click', event => {
    const save = event.target.closest('[data-me-save]');
    if (save) {
      const saved = readWatchlist();
      const id = save.dataset.meSave;
      saved.set(id, !isSaved(save, id));
      try { localStorage.setItem(storageKey, JSON.stringify(Object.fromEntries(saved))); } catch { /* Current page remains usable. */ }
      syncWatchlist();
    }

    const filter = event.target.closest('[data-me-filter]');
    if (filter) {
      const shelf = filter.closest('[data-media-kit]');
      for (const button of shelf.querySelectorAll('[data-me-filter]')) {
        button.setAttribute('aria-pressed', String(button === filter));
      }
      refreshShelf(shelf);
    }
  });

  document.addEventListener('input', event => {
    if (event.target.matches('[data-me-search]')) refreshShelf(event.target.closest('[data-media-kit]'));
  });
  document.addEventListener('change', event => {
    if (event.target.matches('[data-me-seats] input[name="seat"]')) syncSeats(event.target.form, event.target);
  });
  document.addEventListener('vibe-media-ready', initialize);
  addEventListener('storage', event => {
    if (event.key === storageKey) { watchlist = undefined; syncWatchlist(); }
  });
  addEventListener('pageshow', () => {
    watchlist = undefined;
    initialize();
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initialize, { once: true });
  else initialize();
})();
