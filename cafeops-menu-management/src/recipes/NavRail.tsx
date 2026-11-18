/**
 * M3 navigation rail (Figma "Navigation Rail", 96px). Recipes and Menu are
 * live; on a recipe page Recipes goes back to the list. The avatar
 * opens the prototype settings sheet.
 */
import { useRecipeStore } from './store';

export function NavRail() {
  const { view, openList, openMenu, settingsOpen, setSettingsOpen } = useRecipeStore();
  return (
    <nav className="nav-rail" aria-label="CafeOps">
      <md-icon-button aria-label="Menu" title="Coming soon">
        <md-icon>menu</md-icon>
      </md-icon-button>
      <div className="nav-items">
        <NavItem icon="shelves" label="Inventory" />
        <NavItem icon="menu_book" label="Recipes" active={view !== 'menu'} current={view === 'list'} onClick={view === 'list' ? undefined : openList} />
        <NavItem icon="calendar_view_week" label="Menu" active={view === 'menu'} current={view === 'menu'} onClick={view === 'menu' ? undefined : () => openMenu()} />
      </div>
      <button
        type="button"
        id="nav-avatar"
        className={`nav-avatar ${settingsOpen ? 'open' : ''}`}
        aria-label="Prototype settings"
        aria-expanded={settingsOpen}
        title="Prototype settings"
        onClick={() => setSettingsOpen(!settingsOpen)}
      >
        <md-icon aria-hidden="true">person</md-icon>
      </button>
    </nav>
  );
}

function NavItem({ icon, label, active, current, onClick }: { icon: string; label: string; active?: boolean; current?: boolean; onClick?: () => void }) {
  return (
    <button
      type="button"
      className={`nav-item ${active ? 'active' : ''} ${onClick ? 'linked' : ''}`}
      aria-current={current ? 'page' : undefined}
      title={active || onClick ? undefined : 'Coming soon'}
      onClick={onClick}
    >
      <span className="nav-pill">
        <md-icon aria-hidden="true">{icon}</md-icon>
      </span>
      <span className="md-typescale-label-medium">{label}</span>
    </button>
  );
}
