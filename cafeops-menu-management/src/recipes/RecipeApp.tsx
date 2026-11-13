import { Snackbar } from '../components/Feedback';
import { ErrorBanner } from '../components/Validation';
import { GooglerTab } from './GooglerTab';
import { KitchenTab } from './KitchenTab';
import { RecipeHeader } from './RecipeHeader';
import { SettingsPanel } from './SettingsPanel';
import { RecipeStoreProvider, useRecipeStore } from './store';
import { listNames } from './validation';
import './recipe.css';

function Page() {
  const { tab, snack, closeSnack, selectedId, settings } = useRecipeStore();
  return (
    <div className="app-shell">
      <SettingsPanel />
      <main className={`recipe-page ${settings.highlight ? 'highlight-on' : ''}`} key={selectedId}>
        <RecipeHeader />
        <div className="recipe-body">
          <MissingBanner />
          {tab === 'kitchen' ? <KitchenTab /> : <GooglerTab />}
        </div>
      </main>
      {snack ? <Snackbar key={snack.id} id={snack.id} message={snack.message} onAction={snack.undo} onClose={closeSnack} /> : null}
    </div>
  );
}

/** "2 required items weren't imported: ingredients and yield." */
function MissingBanner() {
  const { issues, notImported } = useRecipeStore();
  if (!issues.length) return null;
  const n = issues.length;
  const fromImport = issues.every((i) => notImported(i.key));
  const verb = fromImport ? (n === 1 ? "wasn't imported" : "weren't imported") : n === 1 ? 'is missing' : 'are missing';
  return (
    <ErrorBanner>
      {n} required item{n === 1 ? '' : 's'} {verb}: {listNames(issues)}. Add {n === 1 ? 'it' : 'them'} to finish reviewing this recipe.
    </ErrorBanner>
  );
}

export function RecipeApp() {
  return (
    <RecipeStoreProvider>
      <Page />
    </RecipeStoreProvider>
  );
}
