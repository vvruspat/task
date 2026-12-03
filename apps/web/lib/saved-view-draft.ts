import { isValueGrouping, type SavedView } from "@task/api-client";

export type SavedViewDraft = Pick<
  SavedView,
  "name" | "description" | "projectId" | "visibility" | "layout" | "settings"
>;

export function activeViewFilters(draft: SavedViewDraft): SavedView["settings"]["filters"] {
  const filters = draft.settings.filters ?? [];
  return draft.layout === "matrix"
    ? filters.filter((filter) => filter.field !== "template")
    : filters;
}

export function changeSavedViewLayout(
  draft: SavedViewDraft,
  layout: SavedView["layout"],
): SavedViewDraft {
  const settings = draft.settings;
  // Older Matrix views kept their group fields separate from the default List/Board pair.
  const matrixPrimary = settings.matrixRowGrouping ?? "title";
  const matrixSecondary = settings.matrixSubGrouping ?? "none";
  const useMatrixFields =
    draft.layout === "matrix" &&
    layout !== "matrix" &&
    settings.grouping === "status" &&
    settings.subGrouping === "none" &&
    (matrixPrimary !== "title" || matrixSecondary !== "none");
  const grouping = useMatrixFields ? matrixPrimary : settings.grouping;
  const subGrouping = useMatrixFields ? matrixSecondary : settings.subGrouping;
  const shouldApplyBoardGrouping =
    layout === "board" &&
    draft.layout !== "board" &&
    subGrouping === "none" &&
    !isValueGrouping(grouping);
  return {
    ...draft,
    layout,
    settings: {
      ...draft.settings,
      grouping,
      subGrouping: shouldApplyBoardGrouping ? "parent_task" : subGrouping,
      displayProperties: [...draft.settings.displayProperties],
      filters: [...(draft.settings.filters ?? [])],
    },
  };
}

type Grouping = SavedView["settings"]["grouping"];

export function changeViewGrouping(
  draft: SavedViewDraft,
  level: 1 | 2,
  field: Grouping,
): SavedViewDraft {
  const settings = draft.settings;
  const matrix = draft.layout === "matrix";
  const first = matrix ? (settings.matrixRowGrouping ?? "title") : settings.grouping;
  const second = matrix ? (settings.matrixSubGrouping ?? "none") : settings.subGrouping;
  const grouping = level === 1 ? field : first;
  const subGrouping = level === 2 ? field : field !== "none" && field === second ? first : second;
  const fitsMatrix =
    isValueGrouping(grouping) &&
    (subGrouping === "none" || isValueGrouping(subGrouping)) &&
    grouping !== subGrouping;
  if (matrix && !fitsMatrix) return draft;
  return {
    ...draft,
    settings: {
      ...settings,
      grouping,
      subGrouping,
      ...(fitsMatrix ? { matrixRowGrouping: grouping, matrixSubGrouping: subGrouping } : {}),
    },
  };
}

export function duplicateSavedViewDraft(
  draft: SavedViewDraft,
  name: string,
  visibility: SavedView["visibility"],
): SavedViewDraft {
  return {
    ...draft,
    name,
    visibility,
    settings: structuredClone(draft.settings),
  };
}
