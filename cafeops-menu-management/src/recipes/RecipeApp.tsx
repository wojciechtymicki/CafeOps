import { Snackbar } from '../components/Feedback';
import { GooglerTab } from './GooglerTab';
import { KitchenTab } from './KitchenTab';
import { NavRail } from './NavRail';
import { MenuReview } from './MenuReview';
import { MenuWeek } from './MenuWeekView';
import { RecipeHeader, useArrowKeysBetweenRecipes } from './RecipeHeader';
import { RecipeList } from './RecipeList';
import { SettingsPanel } from './SettingsPanel';
import { RecipeStoreProvider, useRecipeStore } from './store';
import './recipe.css';

function Page() {
  const { tab, snack, closeSnack, selectedId, settings, view, settingsOpen, menuReviewOpen } = useRecipeStore();
  // ← → step between recipes on a recipe page, or between dishes in the menu review
  useArrowKeysBetweenRecipes(view === 'recipe' || (view === 'menu' && menuReviewOpen));
  return (
    <div className={`app-shell ${view === 'list' || view === 'menu' ? 'on-list' : ''}`}>
      {/* The review is a focused page: no rail, its breadcrumb leads back */}
      {view === 'menu' && menuReviewOpen ? null : <NavRail />}
      {view === 'list' ? (
        <RecipeList />
      ) : view === 'menu' ? (
        // The week's menu, or the review as its own page (open on arrival); back restores the week view
        menuReviewOpen ? (
          <MenuReview />
        ) : (
          <MenuWeek />
        )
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
