(function () {
  const tabs = Array.from(document.querySelectorAll('.tab-button'));
  const panels = Array.from(document.querySelectorAll('.tab-panel'));
  const season = document.querySelector('.season');

  function setActiveTab(nextTab, updateHash = true) {
    tabs.forEach(tab => {
      const isActive = tab === nextTab;
      const panel = document.getElementById(tab.getAttribute('aria-controls'));
      tab.setAttribute('aria-selected', isActive ? 'true' : 'false');
      tab.tabIndex = isActive ? 0 : -1;
      panel.hidden = !isActive;
    });
    if (updateHash) {
      const url = new URL(window.location.href);
      url.hash = nextTab.dataset.hash;
      history.replaceState(null, '', url);
    }
  }

  function parseMatchDate(card) {
    const rawDate = card.dataset.date || '';
    const match = rawDate.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    if (!match) return null;
    const [, day, month, year] = match;
    return new Date(Number(year), Number(month) - 1, Number(day));
  }

  function partitionMatches(panel) {
    const upcomingGroup = panel.querySelector('.upcoming-group');
    const pastGroup = panel.querySelector('.past-group');
    const upcomingCards = panel.querySelector('.upcoming-cards');
    const pastCards = panel.querySelector('.past-cards');
    if (!upcomingGroup || !pastGroup || !upcomingCards || !pastCards) return;

    const cards = Array.from(panel.querySelectorAll('.card'));
    if (!cards.length) return;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    cards.forEach(card => {
      const matchDate = parseMatchDate(card);
      if (matchDate && matchDate < today) {
        card.dataset.past = "true";
        pastCards.appendChild(card);
      } else {
        card.dataset.past = "false";
        upcomingCards.appendChild(card);
      }
    });

    upcomingGroup.hidden = !upcomingCards.children.length;
    pastGroup.hidden = !pastCards.children.length;
  }

  function setActiveFromHash() {
    const hash = window.location.hash.slice(1);
    const tab = tabs.find(tab => encodeURIComponent(tab.dataset.hash) === hash);
    // La categoria potrebbe non esistere nella stagione di destinazione.
    setActiveTab(tab || tabs[0], !tab);
  }

  if (season) {
    season.addEventListener('change', () => {
      const index = window.location.protocol === 'file:' ? 'index.html' : '';
      window.location.assign(season.value + index + window.location.hash);
    });
    // Ripristina l'anno della pagina anche quando si torna indietro dalla cache.
    window.addEventListener('pageshow', () => {
      season.selectedIndex = Array.from(season.options).findIndex(option => option.defaultSelected);
    });
  }

  function moveTabFocus(currentTab, direction) {
    const currentIndex = tabs.indexOf(currentTab);
    const nextIndex = (currentIndex + direction + tabs.length) % tabs.length;
    const nextTab = tabs[nextIndex];
    nextTab.focus();
    setActiveTab(nextTab);
  }

  tabs.forEach(tab => {
    tab.addEventListener('click', () => setActiveTab(tab));
    tab.addEventListener('keydown', event => {
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
        event.preventDefault();
        moveTabFocus(tab, 1);
      } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
        event.preventDefault();
        moveTabFocus(tab, -1);
      } else if (event.key === 'Home') {
        event.preventDefault();
        tabs[0].focus();
        setActiveTab(tabs[0]);
      } else if (event.key === 'End') {
        event.preventDefault();
        tabs[tabs.length - 1].focus();
        setActiveTab(tabs[tabs.length - 1]);
      }
    });
  });
  panels.forEach(partitionMatches);
  setActiveFromHash();
  window.addEventListener('hashchange', setActiveFromHash);
})();
