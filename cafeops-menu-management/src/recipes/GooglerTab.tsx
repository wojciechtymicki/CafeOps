import { useMemo } from 'react';
import { InlineField } from '../components/InlineField';
import { AddWhenEmpty } from '../components/Validation';
import { MenuSelect } from '../components/MenuSelect';
import { CafeOpsMarker, Chip } from '../components/Chips';
import { Card, CollapsibleCard, FieldRow, SegmentedList } from '../components/Layout';
import { DISH_ICONS, DISH_ICON_LABELS, DishCard, DishCardIcon, DishCardMini } from './maitreg';
import { cardKindFor, dietTag, visibleDietLabels, type CardKind } from './rules';
import { BOOK, useFieldView, useRecipeStore } from './store';

const uniq = (xs: string[]) => [...new Set(xs.filter(Boolean))].sort((a, b) => a.localeCompare(b));

function WhatDinersSee() {
  const { recipe, set } = useRecipeStore();
  const { highlighted } = useFieldView();
  return (
    <CollapsibleCard title="What diners see">
      <SegmentedList>
        <FieldRow label="Description" cafeops={highlighted(recipe.description)}>
          <InlineField
            multiline
            value={recipe.description.value}
            onChange={(v) => set('description', v)}
            label="Description"
            placeholder="Add a description for diners"
          />
        </FieldRow>
        <FieldRow label="Diner ingredients" cafeops={highlighted(recipe.dinerIngredients)}>
          <InlineField
            multiline
            value={recipe.dinerIngredients.value}
            onChange={(v) => set('dinerIngredients', v)}
            label="Diner ingredients"
            placeholder="List ingredients for diners"
          />
        </FieldRow>
        <FieldRow label="Main flavour" cafeops={highlighted(recipe.mainFlavour)}>
          <InlineField value={recipe.mainFlavour.value} onChange={(v) => set('mainFlavour', v)} label="Main flavour" placeholder="Add main flavour" />
        </FieldRow>
      </SegmentedList>
    </CollapsibleCard>
  );
}

function AllergensAndDiet() {
  const { recipe, setTab } = useRecipeStore();
  const { highlighted } = useFieldView();
  const std = recipe.standardAllergens.value;
  const labels = visibleDietLabels(recipe.dietLabels.value, std);
  return (
    <CollapsibleCard title="Allergens and diet">
      <SegmentedList>
        <FieldRow label="Allergens" cafeops={highlighted(recipe.standardAllergens)}>
          <span className="chip-row">
            {std.length ? std.map((a) => <Chip key={a} label={a} tone="allergen" />) : <span className="muted md-typescale-body-medium">—</span>}
          </span>
        </FieldRow>
        <FieldRow label="Diet labels" cafeops={highlighted(recipe.dietLabels)}>
          <span className="chip-row">
            {labels.length ? (
              labels.map((l) => <Chip key={l} label={l} tone={highlighted(recipe.dietLabels) ? 'cafeops' : 'neutral'} />)
            ) : (
              <span className="muted md-typescale-body-medium">—</span>
            )}
          </span>
        </FieldRow>
      </SegmentedList>
      <p className="hint md-typescale-body-small">
        <md-icon aria-hidden="true">info</md-icon>
        Allergens and diet labels come from the recipe.{' '}
        <button type="button" className="text-link" onClick={() => setTab('kitchen')}>
          Edit them in Kitchen
        </button>
      </p>
    </CollapsibleCard>
  );
}

function BehindTheScenes() {
  const { recipe, set, missing } = useRecipeStore();
  const { highlighted } = useFieldView();
  const cuisines = useMemo(() => uniq(BOOK.recipes.map((r) => r.enrichment.cuisine)), []);
  const proteins = useMemo(() => uniq(BOOK.recipes.map((r) => r.enrichment.primaryProtein)), []);
  const tone = (on: boolean) => (on ? 'cafeops' : 'neutral');
  return (
    <CollapsibleCard title="Behind the scenes">
      <SegmentedList>
        <FieldRow label="Cuisine" cafeops={highlighted(recipe.cuisine)}>
          <MenuSelect
            variant="chip"
            tone={tone(highlighted(recipe.cuisine))}
            value={recipe.cuisine.value}
            options={cuisines}
            onChange={(v) => set('cuisine', v)}
            label="Cuisine"
            placeholder="Not set"
          />
        </FieldRow>
        <FieldRow label="Main protein" cafeops={highlighted(recipe.mainProtein)}>
          <MenuSelect
            variant="chip"
            tone={tone(highlighted(recipe.mainProtein))}
            value={recipe.mainProtein.value}
            options={proteins}
            onChange={(v) => set('mainProtein', v)}
            label="Main protein"
            placeholder="Not set"
          />
        </FieldRow>
        <FieldRow label="Recipe category">
          <InlineField value={recipe.recipeCategory.value} onChange={(v) => set('recipeCategory', v)} label="Recipe category" placeholder="Not provided" />
        </FieldRow>
        {/* Optional: empty reads "Not provided", like Recipe category */}
        <FieldRow label="Google station">
          <InlineField value={recipe.googleStation.value} onChange={(v) => set('googleStation', v)} label="Google station" placeholder="Not provided" />
        </FieldRow>
        <FieldRow label="Production area" issue={missing('productionArea') && 'productionArea'}>
          <AddWhenEmpty empty={missing('productionArea')} label="production area">
            <InlineField value={recipe.productionArea.value} onChange={(v) => set('productionArea', v)} label="Production area" placeholder="Not provided" />
          </AddWhenEmpty>
        </FieldRow>
      </SegmentedList>
    </CollapsibleCard>
  );
}

const ICON_BY_LABEL = new Map(DISH_ICONS.map((i) => [DISH_ICON_LABELS[i], i] as const));

/** MaitreG's dish artwork, picked by CafeOps from the Primary Protein. */
function DinerThumbnail() {
  const { recipe, set } = useRecipeStore();
  const { highlighted } = useFieldView();
  const icon = recipe.dishIcon.value;
  return (
    <Card title="Diner thumbnail">
      <div className="maitreg thumb-hero">
        {icon ? <DishCardIcon icon={icon} /> : <span className="thumb-empty md-typescale-body-medium">No thumbnail until CafeOps picks one</span>}
      </div>
      <div className={`seg-row field-row thumb-row ${highlighted(recipe.dishIcon) ? 'cafeops-row' : ''}`}>
        <span className="row-label md-typescale-body-medium">Icon</span>
        <span className="row-value">
          <MenuSelect
            variant="chip"
            tone={highlighted(recipe.dishIcon) ? 'cafeops' : 'neutral'}
            value={icon ? DISH_ICON_LABELS[icon] : ''}
            options={DISH_ICONS.map((i) => DISH_ICON_LABELS[i])}
            onChange={(label) => set('dishIcon', ICON_BY_LABEL.get(label) ?? 'vegetable')}
            label="Thumbnail icon"
            placeholder="Choose an icon"
          />
        </span>
        {highlighted(recipe.dishIcon) ? <CafeOpsMarker /> : null}
      </div>
    </Card>
  );
}

const KIND_LABEL: Record<CardKind, string> = { big: 'Big card', mid: 'Card', small: 'Mini card' };
const SMALLER: Record<CardKind, CardKind[]> = { big: ['big', 'mid', 'small'], mid: ['mid', 'small'], small: ['small'] };

/** The dish as MaitreG shows it: the card its rules give it, then the smaller ones a place may use. */
function DishCardPreview() {
  const { recipe, imported } = useRecipeStore();
  const std = recipe.standardAllergens.value;
  const allergens = std.length ? std.join(', ') : undefined;
  const diet = dietTag(visibleDietLabels(recipe.dietLabels.value, std));
  const icon = recipe.dishIcon.value;
  const name = recipe.title.value || 'Untitled dish';
  const cafe = recipe.concept.value || 'Cafe name';
  const { kind, why } = cardKindFor(imported, recipe.ingredients.filter((i) => i.kind === 'item').length);

  const card = (k: CardKind) =>
    k === 'big' ? (
      <DishCard
        type="vertical"
        name={name}
        cafe={cafe}
        allergens={allergens}
        diet={diet}
        showBadge={false}
        image={icon ? <DishCardIcon icon={icon} /> : undefined}
      />
    ) : k === 'mid' ? (
      <DishCard
        type="horizontal"
        block
        name={name}
        cafe={cafe}
        allergens={allergens}
        showBadge={false}
        image={icon ? <DishCardIcon icon={icon} size="sm" /> : undefined}
      />
    ) : (
      // Where space is short the mini card has no add button (Figma 602:39915)
      <DishCardMini block name={name} allergens={allergens} showAddToTray={k === kind} />
    );

  return (
    <Card title="Dish card preview">
      <p className="hint md-typescale-body-small">
        <md-icon aria-hidden="true">info</md-icon>
        MaitreG shows this dish as a {KIND_LABEL[kind].toLowerCase()}: {why}.
      </p>
      <div className="maitreg dish-previews">
        {SMALLER[kind].map((k) => (
          <figure key={k} className="dish-preview">
            <figcaption className="md-typescale-label-medium muted">
              {KIND_LABEL[k]}
              {k === kind ? ' · default' : ' · where space is short'}
            </figcaption>
            {card(k)}
          </figure>
        ))}
      </div>
    </Card>
  );
}

export function GooglerTab() {
  return (
    <div className="columns">
      <div className="col-main">
        <WhatDinersSee />
        <AllergensAndDiet />
        <BehindTheScenes />
      </div>
      <div className="col-side">
        <DinerThumbnail />
        <DishCardPreview />
      </div>
    </div>
  );
}
