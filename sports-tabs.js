const sportTabList = document.querySelector('.sport-tabs');
const sportTabs = Array.from(sportTabList.querySelectorAll('[role="tab"]'));

function selectSport(activeTab) {
  sportTabs.forEach(tab => {
    const selected = tab === activeTab;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
    document.getElementById(tab.getAttribute('aria-controls')).hidden = !selected;
  });
}

function selectSportFromHash() {
  const match = sportTabs.find(tab => tab.getAttribute('aria-controls') === location.hash.slice(1));
  selectSport(match || sportTabs[0]);
}

function activateSport(tab) {
  history.replaceState(null, '', '#' + tab.getAttribute('aria-controls'));
  selectSport(tab);
}

sportTabs.forEach((tab, index) => {
  tab.addEventListener('click', () => activateSport(tab));
  tab.addEventListener('keydown', event => {
    const last = sportTabs.length - 1;
    const destinations = {
      ArrowLeft: (index + last) % sportTabs.length,
      ArrowRight: (index + 1) % sportTabs.length,
      Home: 0,
      End: last
    };
    const next = destinations[event.key];
    if (typeof next !== 'number') return;
    event.preventDefault();
    sportTabs[next].focus();
    activateSport(sportTabs[next]);
  });
});

selectSportFromHash();
sportTabList.hidden = false;
window.addEventListener('hashchange', selectSportFromHash);
