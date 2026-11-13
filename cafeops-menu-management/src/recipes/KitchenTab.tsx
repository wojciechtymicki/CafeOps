import { useEffect, useRef, useState } from 'react';
import { InlineField } from '../components/InlineField';
import { MenuSelect } from '../components/MenuSelect';
import { AddChipMenu, CafeOpsMarker, InputChip, RemovableChip } from '../components/Chips';
import { Card, CollapsibleCard, FieldRow, NoteBox, SegmentedList } from '../components/Layout';
import { ImageReplace } from '../components/Feedback';
import { uid, type IngredientRow, type Recipe, type StepRow } from './model';
import { conflictsOf, DIET_LABELS, MAJOR_ALLERGENS, visibleDietLabels } from './rules';
import { IMPORTED, useFieldView, useRecipeStore } from './store';
import { convert, fmt, INGREDIENT_UNITS, parseAmount, YIELD_UNITS } from './units';

/* ---------------- Ingredients ---------------- */

/** Sub-recipe name: editable like any name, shown as a link, with an "open" button. */
function SubRecipeName({ row, onChange }: { row: IngredientRow; onChange: (name: string) => void }) {
  const { select } = useRecipeStore();
  const link = row.link!;
  const inBook = link.kind === 'recipe' && IMPORTED.has(link.recipeId);
  return (
    <span className="sub-name">
      <InlineField wrap value={row.name} onChange={onChange} label="Sub-recipe name" placeholder="Sub-recipe name" className="inl-link" />
      {inBook ? (
        <md-icon-button class="sub-open" aria-label={`Open ${row.name}`} title="Open this sub-recipe" onClick={() => select((link as { recipeId: string }).recipeId, { push: true })}>
          <md-icon>arrow_outward</md-icon>
        </md-icon-button>
      ) : link.kind === 'external' ? (
        <md-icon-button class="sub-open" href={link.url} target="_blank" aria-label={`Open ${row.name} in its spreadsheet`} title="Sub-recipe in another spreadsheet">
          <md-icon>open_in_new</md-icon>
        </md-icon-button>
      ) : null}
    </span>
  );
}

function IngredientsCard() {
  const { recipe, mutate, set, showSnack } = useRecipeStore();
  const [focusUid, setFocusUid] = useState<string | null>(null);
  const focusRef = useRef<HTMLInputElement & HTMLTextAreaElement>(null);
  useEffect(() => {
    if (focusUid) focusRef.current?.focus();
  }, [focusUid]);

  const update = (u: string, patch: Partial<IngredientRow>) =>
    mutate((r) => ({ ...r, ingredients: r.ingredients.map((i) => (i.uid === u ? { ...i, ...patch } : i)) }));
  const remove = (row: IngredientRow) => {
    const index = recipe.ingredients.findIndex((i) => i.uid === row.uid);
    mutate((r) => ({ ...r, ingredients: r.ingredients.filter((i) => i.uid !== row.uid) }));
    showSnack(`${row.name || 'Ingredient'} removed`, () =>
      mutate((r) => {
        const list = [...r.ingredients];
        list.splice(index, 0, row);
        return { ...r, ingredients: list };
      }),
    );
  };
  const add = () => {
    const row: IngredientRow = { uid: uid(), kind: 'item', name: '', prep: '', amount: '', unit: 'oz', upc: '' };
    mutate((r) => ({ ...r, ingredients: [...r.ingredients, row] }));
    setFocusUid(row.uid);
  };

  return (
    <CollapsibleCard title="Ingredients">
      <div className="ing-table" role="table" aria-label="Ingredients">
        <div className="ing-row ing-head md-typescale-emphasized-label-small" role="row">
          <span role="columnheader">Ingredient</span>
          <span role="columnheader">Prep specs</span>
          <span role="columnheader">Amount</span>
          <span role="columnheader">Conversion</span>
          <span role="columnheader">UPC / GTIN</span>
          <span role="columnheader" className="sr-only">Actions</span>
        </div>
        {recipe.ingredients.map((row) => {
          if (row.kind === 'heading')
            return (
              <div key={row.uid} className="ing-row ing-heading" role="row">
                <span role="cell" className="span-all">
                  <InlineField value={row.name} onChange={(v) => update(row.uid, { name: v })} label="Ingredient group" type="md-typescale-title-small" />
                </span>
              </div>
            );
          const amount = parseAmount(row.amount);
          const invalid = row.amount.trim() !== '' && amount === null;
          const conv = convert(amount, row.unit);
          const nm = row.name || 'new ingredient';
          return (
            <div key={row.uid} className="ing-row" role="row">
              <span role="cell">
                {row.link ? (
                  <SubRecipeName row={row} onChange={(v) => update(row.uid, { name: v })} />
                ) : (
                  <InlineField
                    wrap
                    value={row.name}
                    onChange={(v) => update(row.uid, { name: v })}
                    label="Ingredient name"
                    placeholder="Ingredient name"
                    inputRef={focusUid === row.uid ? focusRef : undefined}
                  />
                )}
              </span>
              <span role="cell">
                <InlineField wrap value={row.prep} onChange={(v) => update(row.uid, { prep: v })} label={`Prep specs for ${nm}`} placeholder="—" />
              </span>
              <span role="cell" className="amount-cell">
                <InlineField value={row.amount} onChange={(v) => update(row.uid, { amount: v })} label={`Amount of ${nm}`} placeholder="0" invalid={invalid} />
                <MenuSelect value={row.unit} options={[...INGREDIENT_UNITS]} onChange={(v) => update(row.uid, { unit: v })} label={`Unit for ${nm}`} />
              </span>
              <span role="cell" className="md-typescale-body-medium conv">{conv && !invalid ? `${fmt(conv.amount)} ${conv.unit}` : '—'}</span>
              <span role="cell">
                <InlineField value={row.upc} onChange={(v) => update(row.uid, { upc: v })} label={`UPC / GTIN for ${nm}`} placeholder="—" />
              </span>
              <span role="cell" className="row-actions">
                <md-icon-button aria-label={`Delete ${nm}`} onClick={() => remove(row)}>
                  <md-icon>delete</md-icon>
                </md-icon-button>
              </span>
            </div>
          );
        })}
      </div>
      <md-text-button class="add-btn" onClick={add}>
        <md-icon slot="icon">add</md-icon>
        Add ingredient
      </md-text-button>
      <NoteBox title="Ingredient notes">
        <InlineField multiline value={recipe.ingredientNotes.value} onChange={(v) => set('ingredientNotes', v)} label="Ingredient notes" placeholder="Not provided" className="note-field" />
      </NoteBox>
    </CollapsibleCard>
  );
}

/* ---------------- Allergens ---------------- */

function AllergensCard() {
  const { recipe, set } = useRecipeStore();
  const { shown, highlighted } = useFieldView();
  const cardAllergens = recipe.allergens.value;
  const std = shown(recipe.standardAllergens, []);
  const labels = shown(recipe.dietLabels, []);
  const visible = visibleDietLabels(labels, std);
  const hidden = labels.filter((l) => !visible.includes(l));

  return (
    <CollapsibleCard title="Allergens">
      <SegmentedList>
        <FieldRow label="Allergens / sensitivities">
          <span className="chip-row">
            {cardAllergens.length ? null : <span className="muted md-typescale-body-medium">None listed</span>}
            {cardAllergens.map((a) => (
              <RemovableChip key={a} label={a} tone="allergen" onRemove={() => set('allergens', cardAllergens.filter((x) => x !== a))} />
            ))}
            <AddChipMenu
              label="Add allergen"
              options={MAJOR_ALLERGENS.filter((a) => !cardAllergens.includes(a)).map((value) => ({ value }))}
              onPick={(v) => set('allergens', [...cardAllergens, v])}
            />
          </span>
        </FieldRow>
        <FieldRow label="Standard allergens" cafeops={highlighted(recipe.standardAllergens)}>
          <span className="chip-row">
            {std.length ? null : <span className="muted md-typescale-body-medium">—</span>}
            {std.map((a) => (
              <RemovableChip key={a} label={a} tone="allergen" onRemove={() => set('standardAllergens', std.filter((x) => x !== a))} />
            ))}
            <AddChipMenu
              label="Add allergen"
              options={MAJOR_ALLERGENS.filter((a) => !std.includes(a)).map((value) => ({ value }))}
              onPick={(v) => set('standardAllergens', [...std, v])}
            />
          </span>
        </FieldRow>
        <FieldRow label="Diet labels" cafeops={highlighted(recipe.dietLabels)}>
          <span className="chip-row">
            {visible.length ? null : <span className="muted md-typescale-body-medium">—</span>}
            {visible.map((l) => (
              <RemovableChip key={l} label={l} tone={highlighted(recipe.dietLabels) ? 'cafeops' : 'neutral'} onRemove={() => set('dietLabels', labels.filter((x) => x !== l))} />
            ))}
            <AddChipMenu
              label="Add label"
              options={DIET_LABELS.filter((l) => !labels.includes(l)).map((value) => {
                const c = conflictsOf(value, std);
                return { value, disabled: c.length > 0, supporting: c.length ? `Conflicts with ${c.join(', ')}` : undefined };
              })}
              onPick={(v) => set('dietLabels', [...labels, v])}
            />
          </span>
        </FieldRow>
      </SegmentedList>
      {hidden.length ? (
        <p className="hint md-typescale-body-small">
          <md-icon aria-hidden="true">visibility_off</md-icon>
          Hidden because of the allergens: {hidden.map((l) => `${l} (conflicts with ${conflictsOf(l, std).join(', ')})`).join('; ')}. Remove the allergen to bring it back.
        </p>
      ) : null}
    </CollapsibleCard>
  );
}

/* ---------------- Procedure ---------------- */

function StatTile({ label, children, cafeops }: { label: string; children: React.ReactNode; cafeops?: boolean }) {
  return (
    <div className={`tile ${cafeops ? 'cafeops-row' : ''}`}>
      <span className="tile-label md-typescale-body-small">
        {label}
        {cafeops ? <CafeOpsMarker /> : null}
      </span>
      <span className="tile-value md-typescale-emphasized-body-medium">{children}</span>
    </div>
  );
}

function ProcedureCard() {
  const { recipe, mutate, set, showSnack, select } = useRecipeStore();
  const [focus, setFocus] = useState<{ uid: string; at: 'end' } | null>(null);
  const refs = useRef(new Map<string, HTMLTextAreaElement>());
  useEffect(() => {
    if (!focus) return;
    const el = refs.current.get(focus.uid);
    if (el) {
      el.focus();
      el.setSelectionRange(el.value.length, el.value.length);
    }
  }, [focus]);

  const steps = recipe.steps;
  const setSteps = (fn: (s: StepRow[]) => StepRow[]) => mutate((r: Recipe) => ({ ...r, steps: fn(r.steps) }));
  const update = (u: string, text: string) => setSteps((s) => s.map((x) => (x.uid === u ? { ...x, text } : x)));
  const insertAfter = (u: string | null) => {
    const row: StepRow = { uid: uid(), kind: 'step', text: '' };
    setSteps((s) => {
      const i = u ? s.findIndex((x) => x.uid === u) : s.length - 1;
      const list = [...s];
      list.splice(i + 1, 0, row);
      return list;
    });
    setFocus({ uid: row.uid, at: 'end' });
  };
  const remove = (row: StepRow, number: number, silent = false) => {
    const index = steps.findIndex((x) => x.uid === row.uid);
    setSteps((s) => s.filter((x) => x.uid !== row.uid));
    if (silent) {
      const prev = steps[index - 1];
      if (prev) setFocus({ uid: prev.uid, at: 'end' });
      return;
    }
    showSnack(`Step ${number} deleted`, () =>
      setSteps((s) => {
        const list = [...s];
        list.splice(index, 0, row);
        return list;
      }),
    );
  };
  const move = (u: string, d: -1 | 1) =>
    setSteps((s) => {
      const i = s.findIndex((x) => x.uid === u);
      const j = i + d;
      if (j < 0 || j >= s.length) return s;
      const list = [...s];
      [list[i], list[j]] = [list[j], list[i]];
      return list;
    });

  // Drag to reorder: the handle starts the drag; any row is a drop target.
  const [drag, setDrag] = useState<{ uid: string; over: string | null } | null>(null);
  const dropOn = (target: string) => {
    if (!drag || drag.uid === target) return setDrag(null);
    setSteps((s) => {
      const from = s.findIndex((x) => x.uid === drag.uid);
      const to = s.findIndex((x) => x.uid === target);
      const list = [...s];
      const [row] = list.splice(from, 1);
      list.splice(to, 0, row);
      return list;
    });
    setDrag(null);
  };

  const subs = recipe.ingredients.filter((i) => i.link);
  const yAmount = parseAmount(recipe.yieldAmount.value);
  const yConv = convert(yAmount, recipe.yieldUnit.value);
  const sAmount = parseAmount(recipe.servingAmount.value);
  const sConv = convert(sAmount, recipe.servingUnit.value);
  const numbers = steps.reduce<number[]>((acc, s) => [...acc, s.kind === 'step' ? (acc.filter(Boolean).length + 1) : 0], []);

  return (
    <CollapsibleCard title="Procedure">
      <SegmentedList>
        {subs.length ? (
          <div className="seg-row prepare md-typescale-body-medium">
            Prepare{' '}
            {subs.map((s, i) => (
              <span key={s.uid}>
                {i ? (i === subs.length - 1 ? ' and ' : ', ') : ''}
                {s.link?.kind === 'recipe' && IMPORTED.has(s.link.recipeId) ? (
                  <button type="button" className="sub-link" onClick={() => select((s.link as { recipeId: string }).recipeId, { push: true })}>
                    {s.name}
                  </button>
                ) : s.link?.kind === 'external' ? (
                  <a className="sub-link" href={s.link.url} target="_blank" rel="noreferrer">
                    {s.name}
                  </a>
                ) : (
                  s.name
                )}
              </span>
            ))}
            .
          </div>
        ) : null}
        {recipe.portionSize.value || recipe.portionSize.source === 'user' ? (
          <div className="seg-row md-typescale-body-medium">
            <span className="muted">For one serving: </span>
            <InlineField value={recipe.portionSize.value} onChange={(v) => set('portionSize', v)} label="Portion size" placeholder="portion" />
          </div>
        ) : null}
        {steps.map((s, i) => {
          const n = numbers[i];
          return (
            <div
              key={s.uid}
              className={`seg-row step ${s.kind === 'heading' ? 'step-heading' : ''} ${drag?.uid === s.uid ? 'dragging' : ''} ${drag && drag.over === s.uid && drag.uid !== s.uid ? 'drop-target' : ''}`}
              onDragOver={(e) => {
                if (!drag) return;
                e.preventDefault();
                if (drag.over !== s.uid) setDrag({ ...drag, over: s.uid });
              }}
              onDrop={(e) => {
                e.preventDefault();
                dropOn(s.uid);
              }}
            >
              <span
                className="drag-handle"
                draggable
                role="button"
                tabIndex={0}
                aria-label={`Reorder ${s.kind === 'step' ? `step ${n}` : 'sub-heading'}: drag, or use the arrow keys`}
                onDragStart={(e) => {
                  e.dataTransfer.effectAllowed = 'move';
                  e.dataTransfer.setData('text/plain', s.text);
                  const row = (e.currentTarget as HTMLElement).closest('.step');
                  if (row) e.dataTransfer.setDragImage(row, 16, 22);
                  setDrag({ uid: s.uid, over: null });
                }}
                onDragEnd={() => setDrag(null)}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                    e.preventDefault();
                    move(s.uid, e.key === 'ArrowUp' ? -1 : 1);
                  }
                }}
              >
                <md-icon aria-hidden="true">drag_indicator</md-icon>
              </span>
              {s.kind === 'step' ? <span className="step-num md-typescale-body-medium">{n}</span> : null}
              <InlineField
                multiline
                value={s.text}
                onChange={(v) => update(s.uid, v)}
                label={s.kind === 'heading' ? 'Procedure sub-heading' : `Step ${n}`}
                placeholder="Describe this step"
                type={s.kind === 'heading' ? 'md-typescale-title-small' : 'md-typescale-body-medium'}
                className="step-field"
                onEnter={() => insertAfter(s.uid)}
                onBackspaceEmpty={() => remove(s, n, true)}
                inputRef={(el: HTMLInputElement & HTMLTextAreaElement | null) => {
                  if (el) refs.current.set(s.uid, el);
                  else refs.current.delete(s.uid);
                }}
              />
              <span className="row-actions">
                <md-icon-button aria-label={s.kind === 'step' ? `Delete step ${n}` : 'Delete sub-heading'} onClick={() => remove(s, n)}>
                  <md-icon>delete</md-icon>
                </md-icon-button>
              </span>
            </div>
          );
        })}
      </SegmentedList>
      <md-text-button class="add-btn" onClick={() => insertAfter(steps.at(-1)?.uid ?? null)}>
        <md-icon slot="icon">add</md-icon>
        Add step
      </md-text-button>
      <div className="tiles">
        <StatTile label="Yield">
          <InlineField value={recipe.yieldAmount.value} onChange={(v) => set('yieldAmount', v)} label="Yield amount" placeholder="0" invalid={recipe.yieldAmount.value !== '' && yAmount === null} />
          <MenuSelect value={recipe.yieldUnit.value} options={[...YIELD_UNITS]} onChange={(v) => set('yieldUnit', v)} label="Yield unit" />
          <span className="muted md-typescale-body-medium">/ {yConv ? `${fmt(yConv.amount)} ${yConv.unit}` : '—'}</span>
        </StatTile>
        <StatTile label="Servings">
          <InlineField value={recipe.servings.value} onChange={(v) => set('servings', v)} label="Number of servings" placeholder="0" />
          <span className="muted">×</span>
          <InlineField value={recipe.servingAmount.value} onChange={(v) => set('servingAmount', v)} label="Serving size" placeholder="0" invalid={recipe.servingAmount.value !== '' && sAmount === null} />
          <MenuSelect value={recipe.servingUnit.value} options={[...INGREDIENT_UNITS]} onChange={(v) => set('servingUnit', v)} label="Serving unit" />
          <span className="muted md-typescale-body-medium">/ {sConv ? `${fmt(sConv.amount)} ${sConv.unit}` : '—'}</span>
        </StatTile>
        <StatTile label="Serving utensil">
          <InlineField value={recipe.utensil.value} onChange={(v) => set('utensil', v)} label="Serving utensil" placeholder="Not provided" />
        </StatTile>
      </div>
    </CollapsibleCard>
  );
}

/* ---------------- Notes ---------------- */

function NotesCard() {
  const { recipe, set } = useRecipeStore();
  return (
    <CollapsibleCard title="Notes">
      <div className="notes">
        <NoteBox title="Chef notes">
          <InlineField multiline value={recipe.chefNotes.value} onChange={(v) => set('chefNotes', v)} label="Chef notes" placeholder="Not provided" className="note-field" />
        </NoteBox>
        <NoteBox title="Additional notes">
          <InlineField multiline value={recipe.additionalNotes.value} onChange={(v) => set('additionalNotes', v)} label="Additional notes" placeholder="Not provided" className="note-field" />
        </NoteBox>
      </div>
    </CollapsibleCard>
  );
}

/* ---------------- Side column ---------------- */

function PlatingPhotoCard() {
  const { recipe, set, showSnack, mutate } = useRecipeStore();
  const box = useRef<HTMLDivElement>(null);
  const change = (url: string) => {
    const prev = recipe.photo;
    set('photo', url);
    showSnack('Photo updated', () => mutate((r) => ({ ...r, photo: prev })));
  };
  return (
    <Card
      title="Plating photo"
      action={
        <md-text-button onClick={() => box.current?.querySelector<HTMLInputElement>('input[type=file]')?.click()}>
          Change
        </md-text-button>
      }
    >
      <div ref={box}>
        <ImageReplace
          src={recipe.photo.value}
          alt={`Plating photo: ${recipe.title.value}`}
          label="Change plating photo"
          onChange={change}
          fallback={
            <span className="img-empty md-typescale-body-medium">
              <md-icon aria-hidden="true">add_photo_alternate</md-icon>
              No photo on the recipe card. Click or drop an image.
            </span>
          }
        />
      </div>
      <p className="hint md-typescale-body-small">
        <md-icon aria-hidden="true">info</md-icon>
        {recipe.photo.source === 'user' ? 'Photo added on this page' : recipe.photo.value ? 'Plating photo from the original recipe card' : 'The recipe card has no photo'}
      </p>
    </Card>
  );
}

function RecipeInfoCard() {
  const { recipe, set, imported } = useRecipeStore();
  const { shown, highlighted } = useFieldView();
  return (
    <Card title="Recipe info">
      <SegmentedList>
        <FieldRow label="Concept / program">
          <InputChip value={recipe.concept.value} onChange={(v) => set('concept', v)} label="Concept / program" placeholder="Not provided" />
        </FieldRow>
        <FieldRow label="Meal period" cafeops={highlighted(recipe.mealPeriod)}>
          <MenuSelect variant="chip" tone={highlighted(recipe.mealPeriod) ? 'cafeops' : 'neutral'} value={recipe.mealPeriod.value} options={['Breakfast', 'Lunch', 'Dinner', 'All day']} onChange={(v) => set('mealPeriod', v)} label="Meal period" placeholder="Not set" />
        </FieldRow>
        <FieldRow label="Chef created by">
          <InlineField value={recipe.chef.value} onChange={(v) => set('chef', v)} label="Chef created by" placeholder="Not provided" align="end" />
        </FieldRow>
        <FieldRow label="Date">
          <InlineField value={recipe.date.value} onChange={(v) => set('date', v)} label="Date" placeholder="Not provided" align="end" />
        </FieldRow>
        <FieldRow label="Prep time" cafeops={highlighted(recipe.prepTime)}>
          <span className="inline-pair">
            <InlineField value={shown(recipe.prepTime, '')} onChange={(v) => set('prepTime', v)} label="Prep time" placeholder="—" align="end" />
            <span className="muted md-typescale-body-medium">{shown(recipe.prepTime, '') ? 'min' : ''}</span>
          </span>
        </FieldRow>
        {imported.refNumber ? (
          <FieldRow label="Reference number">
            <span className="md-typescale-body-medium">{imported.refNumber}</span>
          </FieldRow>
        ) : null}
      </SegmentedList>
    </Card>
  );
}

export function KitchenTab() {
  return (
    <div className="columns">
      <div className="col-main">
        <IngredientsCard />
        <AllergensCard />
        <ProcedureCard />
        <NotesCard />
      </div>
      <div className="col-side">
        <PlatingPhotoCard />
        <RecipeInfoCard />
      </div>
    </div>
  );
}
