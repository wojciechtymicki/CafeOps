import { Snackbar } from '../components/Feedback';
import { GooglerTab } from './GooglerTab';
import { KitchenTab } from './KitchenTab';
import { NavRail } from './NavRail';
import { RecipeHeader } from './RecipeHeader';
import { RecipeList } from './RecipeList';
import { SettingsPanel } from './SettingsPanel';
import { RecipeStoreProvider, useRecipeStore } from './store';
import './recipe.css';

function Page() {
  const { tab, snack, closeSnack, selectedId, settings, view, settingsOpen } = useRecipeStore();
  return (
    <div className={`app-shell ${view === 'list' ? 'on-list' : ''}`}>
      <NavRail />
      {view === 'list' ? (
        <RecipeList />
      ) : (
        <main className={`recipe-page ${settings.highlight ? 'highlight-on' : ''}`} key={selectedId}>
          <RecipeHeader />
          <div className="recipe-body">{tab === 'kitchen' ? <KitchenTab /> : <GooglerTab />}</div>
        </main>
      )}
      {settingsOpen ? <SettingsPanel /> : null}
      {snack ? <Snackbar key={snack.id} id={snack.id} message={snack.message} onAction={snack.undo} onClose={closeSnack} /> : null}
    </div>
  );
}

export function RecipeApp() {
  return (
    <RecipeStoreProvider>
      <Page />
    </RecipeStoreProvider>
  );
}
