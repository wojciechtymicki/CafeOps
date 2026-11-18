import { Snackbar } from '../components/Feedback';
import { GooglerTab } from './GooglerTab';
import { KitchenTab } from './KitchenTab';
import { NavRail } from './NavRail';
import { MenuReview } from './MenuReview';
import { RecipeHeader, useArrowKeysBetweenRecipes } from './RecipeHeader';
import { RecipeList } from './RecipeList';
import { SettingsPanel } from './SettingsPanel';
import { RecipeStoreProvider, useRecipeStore } from './store';
import './recipe.css';

function Page() {
  const { tab, snack, closeSnack, selectedId, settings, view, settingsOpen } = useRecipeStore();
  useArrowKeysBetweenRecipes(view !== 'list');
  return (
    <div className={`app-shell ${view === 'list' || view === 'menu' ? 'on-list' : ''}`}>
      <NavRail />
      {view === 'list' ? (
        <RecipeList />
      ) : view === 'menu' ? (
        <>
          {/* The review opens as a full-screen dialog over the recipe list */}
          <RecipeList />
          <MenuReview />
        </>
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
