import { Snackbar } from '../components/Feedback';
import { GooglerTab } from './GooglerTab';
import { KitchenTab } from './KitchenTab';
import { RecipeHeader } from './RecipeHeader';
import { SettingsPanel } from './SettingsPanel';
import { RecipeStoreProvider, useRecipeStore } from './store';
import './recipe.css';

function Page() {
  const { tab, snack, closeSnack, selectedId, settings } = useRecipeStore();
  return (
    <div className="app-shell">
      <SettingsPanel />
      <main className={`recipe-page ${settings.highlight && settings.enrichment ? 'highlight-on' : ''}`} key={selectedId}>
        <RecipeHeader />
        <div className="recipe-body">{tab === 'kitchen' ? <KitchenTab /> : <GooglerTab />}</div>
      </main>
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
