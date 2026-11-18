/**
 * A recipe's review status (Figma 367:44184, 602:40669, 602:57419), the same
 * in the recipe list and the recipe header. One tag, never two:
 *
 *  | Tag               | Issues? | Certified? | What to do                         |
 *  | N issues (red)    | yes     | no         | Fix the issues; it becomes New     |
 *  | New (grey)        | no      | no         | Optional: certify the CafeOps data |
 *  | Certified (green) | no      | yes        | Nothing                            |
 *
 * A recipe with issues can't be certified.
 */
export interface RecipeStatus {
  issues: number;
  certified: boolean;
}

export type StatusKey = 'review' | 'new' | 'certified';

export function statusKey(s: RecipeStatus): StatusKey {
  return s.issues ? 'review' : s.certified ? 'certified' : 'new';
}

/** `required`: certifying is required here (menu review), so the grey tag says "Not certified" instead of "New". */
export function StatusTags({ status, required }: { status: RecipeStatus; required?: boolean }) {
  const { issues, certified } = status;
  return (
    <span className="status-tags md-typescale-label-medium">
      {issues ? (
        <span className="status-tag tag-issues">
          {issues} {issues === 1 ? 'issue' : 'issues'}
        </span>
      ) : certified ? (
        <span className="status-tag tag-certified">Certified</span>
      ) : (
        <span className="status-tag tag-new">{required ? 'Not certified' : 'New'}</span>
      )}
    </span>
  );
}
