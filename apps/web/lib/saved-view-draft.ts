import type { SavedView } from "@task/api-client";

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
  const shouldApplyBoardGrouping =
    layout === "board" && draft.layout !== "board" && draft.settings.subGrouping === "none";
  return {
    ...draft,
    layout,
    settings: {
      ...draft.settings,
      subGrouping: shouldApplyBoardGrouping ? "parent_task" : draft.settings.subGrouping,
      displayProperties: [...draft.settings.displayProperties],
      filters: [...(draft.settings.filters ?? [])],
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
