"use client";
import {
  Button,
  Flex,
  IconButton,
  Popover,
  Select,
  Text,
  TextArea,
  TextField,
} from "@radix-ui/themes";
import type { SavedView, WorkspaceBootstrap } from "@task/api-client";
import {
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Columns3,
  Funnel,
  Grid3X3,
  Layers3,
  List,
  Settings2,
  X,
} from "lucide-react";
import type { ReactNode } from "react";
import { useState } from "react";
import { useI18n } from "../../i18n/i18n.js";
import type { MessageKey } from "../../i18n/messages.js";
import { SettingSelect } from "../../molecules/SettingSelect/SettingSelect.js";
import { SettingSwitch } from "../../molecules/SettingSwitch/SettingSwitch.js";
import { EmptyState } from "../../organisms/EmptyState/EmptyState.js";
import {
  activeViewFilters,
  changeSavedViewLayout,
  changeViewGrouping,
  type MatrixChoices,
  mergeLogicalStatuses,
  moveMatrixGroup,
  normalizeStatusFilterValue,
  type SavedViewDraft as ViewDraft,
} from "../../views/index.js";
import {
  allProperties,
  filterFields,
  filterOperators,
  groupingOptions,
  matrixFieldLabels,
  matrixRowOptions,
  orderingOptions,
  propertyLabels,
  visibilityOptions,
} from "./config.js";
import type {
  FilterField,
  FilterOperator,
  ViewFilter,
  ViewGrouping,
  ViewSettings,
} from "./types.js";
export function ViewIdentityEditor({
  draft,
  editable,
  setDraft,
}: Readonly<{
  draft: ViewDraft;
  editable: boolean;
  setDraft: (draft: ViewDraft) => void;
}>): ReactNode {
  const { t } = useI18n();
  const [editingTitle, setEditingTitle] = useState(false);
  const [editingDescription, setEditingDescription] = useState(false);
  return (
    <div className="view-identity">
      {editable && editingTitle ? (
        <TextField.Root
          autoFocus
          value={draft.name}
          aria-label={t("views.name")}
          onBlur={() => setEditingTitle(false)}
          onKeyDown={(event) => {
            if (event.key === "Enter") event.currentTarget.blur();
          }}
          onChange={(event) => setDraft({ ...draft, name: event.target.value })}
        />
      ) : editable ? (
        <h1>
          <button type="button" onClick={() => setEditingTitle(true)}>
            {draft.name}
          </button>
        </h1>
      ) : (
        <h1>{draft.name}</h1>
      )}
      {editable && editingDescription ? (
        <TextArea
          autoFocus
          value={draft.description ?? ""}
          placeholder={t("views.descriptionPlaceholder")}
          aria-label={t("views.description")}
          resize="vertical"
          onBlur={() => setEditingDescription(false)}
          onChange={(event) => setDraft({ ...draft, description: event.target.value || null })}
        />
      ) : editable ? (
        <button
          className={draft.description === null ? "view-description empty" : "view-description"}
          type="button"
          onClick={() => setEditingDescription(true)}
        >
          {draft.description ?? t("views.addDescription")}
        </button>
      ) : draft.description === null ? null : (
        <Text color="gray">{draft.description}</Text>
      )}
    </div>
  );
}

export function ViewsEmpty({ onCreate }: Readonly<{ onCreate: () => void }>): ReactNode {
  const { t } = useI18n();
  return (
    <EmptyState
      icon={<Layers3 size={32} />}
      title={t("views.createFirstTitle")}
      description={t("views.createFirstText")}
      actionLabel={t("views.create")}
      onAction={onCreate}
    />
  );
}

export function ViewToolbar({
  groupChoices,
  data,
  draft,
  canManageView,
  setDraft,
}: Readonly<{
  groupChoices: MatrixChoices;
  data: WorkspaceBootstrap;
  draft: ViewDraft;
  canManageView: boolean;
  setDraft: (draft: ViewDraft) => void;
}>): ReactNode {
  const { t } = useI18n();
  const filters = draft.settings.filters ?? [];
  const activeFilters = activeViewFilters(draft);
  const addFilter = (filter: ViewFilter): void =>
    setDraft({
      ...draft,
      settings: { ...draft.settings, filters: [...filters, filter] },
    });
  const removeFilter = (filter: ViewFilter): void =>
    setDraft({
      ...draft,
      settings: {
        ...draft.settings,
        filters: filters.filter((item) => item !== filter),
      },
    });
  return (
    <div className="view-toolbar-region">
      <div className="view-toolbar">
        <div className="layout-toggle">
          <Button
            size="1"
            variant={draft.layout === "list" ? "solid" : "soft"}
            color={draft.layout === "list" ? "indigo" : "gray"}
            onClick={() => setDraft(changeSavedViewLayout(draft, "list"))}
          >
            <List size={14} /> {t("views.list")}
          </Button>
          <Button
            size="1"
            variant={draft.layout === "board" ? "solid" : "soft"}
            color={draft.layout === "board" ? "indigo" : "gray"}
            onClick={() => setDraft(changeSavedViewLayout(draft, "board"))}
          >
            <Columns3 size={14} /> {t("views.board")}
          </Button>
          <Button
            size="1"
            variant={draft.layout === "matrix" ? "solid" : "soft"}
            color={draft.layout === "matrix" ? "indigo" : "gray"}
            onClick={() => setDraft(changeSavedViewLayout(draft, "matrix"))}
          >
            <Grid3X3 size={14} /> {t("views.matrix")}
          </Button>
        </div>
        <div className="view-toolbar-actions">
          <ViewFiltersPopover
            key={draft.layout}
            layout={draft.layout}
            data={data}
            onAdd={addFilter}
          />
          <ViewSettingsPopover
            groupChoices={groupChoices}
            draft={draft}
            canManageView={canManageView}
            setDraft={setDraft}
          />
        </div>
      </div>
      {activeFilters.length > 0 && (
        <div className="view-filter-chips">
          {activeFilters.map((filter) => (
            <span key={`${filter.field}-${filter.operator}-${filter.value ?? "none"}`}>
              {filterLabel(filter, data, t)}
              <button
                type="button"
                aria-label={t("views.removeFilter", { filter: filterLabel(filter, data, t) })}
                onClick={() => removeFilter(filter)}
              >
                <X size={12} />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function ViewFiltersPopover({
  layout,
  data,
  onAdd,
}: Readonly<{
  data: WorkspaceBootstrap;
  layout: SavedView["layout"];
  onAdd: (filter: ViewFilter) => void;
}>): ReactNode {
  const { locale, t } = useI18n();
  const [open, setOpen] = useState(false);
  const [field, setField] = useState<FilterField | null>(null);
  const [operator, setOperator] = useState<FilterOperator>("is");
  const [value, setValue] = useState("");
  const [search, setSearch] = useState("");
  const beginFilter = (nextField: FilterField): void => {
    const initial = initialFilter(nextField, data, t);
    setField(nextField);
    setOperator(initial.operator);
    setValue(initial.value ?? "");
  };
  const reset = (): void => {
    setField(null);
    setSearch("");
  };
  const canAdd =
    field !== null &&
    (operator === "is_empty" || operator === "is_not_empty" || value.trim().length > 0);
  const visibleFields = filterFields.filter(
    (item) =>
      (layout !== "matrix" || item.field !== "template") &&
      t(item.label).toLocaleLowerCase(locale).includes(search.toLocaleLowerCase(locale)),
  );
  return (
    <Popover.Root
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (!nextOpen) reset();
      }}
    >
      <Popover.Trigger>
        <IconButton aria-label={t("views.filters")} variant="soft">
          <Funnel size={16} />
        </IconButton>
      </Popover.Trigger>
      <Popover.Content className="view-filter-popover" align="end">
        {field === null ? (
          <>
            <TextField.Root
              autoFocus
              value={search}
              placeholder={t("views.addFilter")}
              aria-label={t("views.findFilter")}
              onChange={(event) => setSearch(event.target.value)}
            />
            <div className="filter-field-list">
              {visibleFields.map(({ field: optionField, icon: Icon, label }) => (
                <button type="button" key={optionField} onClick={() => beginFilter(optionField)}>
                  <Icon size={17} />
                  <span>{t(label)}</span>
                  <ChevronRight size={14} />
                </button>
              ))}
            </div>
          </>
        ) : (
          <FilterEditor
            data={data}
            field={field}
            operator={operator}
            value={value}
            canAdd={canAdd}
            setOperator={setOperator}
            setValue={setValue}
            onBack={() => setField(null)}
            onAdd={() => {
              onAdd({
                field,
                operator,
                value: operator === "is_empty" || operator === "is_not_empty" ? null : value.trim(),
              });
              setOpen(false);
              reset();
            }}
          />
        )}
      </Popover.Content>
    </Popover.Root>
  );
}

function FilterEditor({
  data,
  field,
  operator,
  value,
  canAdd,
  setOperator,
  setValue,
  onBack,
  onAdd,
}: Readonly<{
  data: WorkspaceBootstrap;
  field: FilterField;
  operator: FilterOperator;
  value: string;
  canAdd: boolean;
  setOperator: (operator: FilterOperator) => void;
  setValue: (value: string) => void;
  onBack: () => void;
  onAdd: () => void;
}>): ReactNode {
  const { t } = useI18n();
  const fieldDefinition = filterFields.find((item) => item.field === field);
  const operators = operatorsForField(field);
  const valueOptions = entityFilterOptions(field, data, t);
  const needsValue = operator !== "is_empty" && operator !== "is_not_empty";
  return (
    <div className="filter-editor">
      <div className="filter-editor-head">
        <IconButton
          size="1"
          variant="ghost"
          color="gray"
          aria-label={t("common.back")}
          onClick={onBack}
        >
          <ArrowLeft size={15} />
        </IconButton>
        <Text weight="medium">
          {fieldDefinition === undefined ? t("views.filter") : t(fieldDefinition.label)}
        </Text>
      </div>
      <div className="filter-editor-control">
        <Text size="1" color="gray">
          {t("views.condition")}
        </Text>
        <Select.Root
          value={operator}
          onValueChange={(nextValue) => {
            const nextOperator = filterOperators.find((item) => item === nextValue);
            if (nextOperator !== undefined) setOperator(nextOperator);
          }}
        >
          <Select.Trigger aria-label={t("views.filterCondition")} />
          <Select.Content className="view-nested-select-content">
            {operators.map((item) => (
              <Select.Item key={item.value} value={item.value}>
                {t(item.label)}
              </Select.Item>
            ))}
          </Select.Content>
        </Select.Root>
      </div>
      {needsValue && (
        <div className="filter-editor-control">
          <Text size="1" color="gray">
            {t("views.value")}
          </Text>
          {field === "content" ? (
            <TextField.Root
              autoFocus
              value={value}
              placeholder={t("views.textValue")}
              aria-label={t("views.filterValue")}
              onChange={(event) => setValue(event.target.value)}
            />
          ) : field === "due_date" ? (
            <TextField.Root
              type="date"
              value={value}
              aria-label={t("views.filterDate")}
              onChange={(event) => setValue(event.target.value)}
            />
          ) : (
            <Select.Root value={value} onValueChange={setValue}>
              <Select.Trigger aria-label={t("views.filterValue")} />
              <Select.Content className="view-nested-select-content">
                {valueOptions.map((item) => (
                  <Select.Item key={item.value} value={item.value}>
                    {item.label}
                  </Select.Item>
                ))}
              </Select.Content>
            </Select.Root>
          )}
        </div>
      )}
      <Button disabled={!canAdd} onClick={onAdd}>
        {t("views.addFilterAction")}
      </Button>
    </div>
  );
}

function ViewSettingsPopover({
  groupChoices,
  draft,
  canManageView,
  setDraft,
}: Readonly<{
  groupChoices: MatrixChoices;
  draft: ViewDraft;
  canManageView: boolean;
  setDraft: (draft: ViewDraft) => void;
}>): ReactNode {
  const { t } = useI18n();
  const settings = draft.settings;
  const update = (next: Partial<ViewSettings>): void =>
    setDraft({ ...draft, settings: { ...settings, ...next } });
  const matrix = draft.layout === "matrix";
  const first = matrix ? (settings.matrixRowGrouping ?? "title") : settings.grouping;
  const second = matrix ? (settings.matrixSubGrouping ?? "none") : settings.subGrouping;
  const firstOptions = matrix ? matrixRowOptions : groupingOptions;
  const secondOptions = matrix
    ? [{ value: "none", label: "views.group.none" } as const, ...matrixRowOptions]
    : groupingOptions;
  return (
    <Popover.Root>
      <Popover.Trigger>
        <IconButton aria-label={t("views.settings")} variant="soft">
          <Settings2 size={16} />
        </IconButton>
      </Popover.Trigger>
      <Popover.Content className="view-settings-popover" align="end">
        {canManageView && (
          <SettingSelect
            label={t("views.visibility")}
            value={draft.visibility}
            options={visibilityOptions.map((option) => ({ ...option, label: t(option.label) }))}
            onChange={(visibility) => setDraft({ ...draft, visibility })}
          />
        )}
        {canManageView && <div className="settings-divider" />}
        <div className="settings-layout-toggle">
          <Button
            size="1"
            variant={draft.layout === "list" ? "solid" : "soft"}
            color="gray"
            onClick={() => setDraft(changeSavedViewLayout(draft, "list"))}
          >
            <List size={14} /> {t("views.list")}
          </Button>
          <Button
            size="1"
            variant={draft.layout === "board" ? "solid" : "soft"}
            color="gray"
            onClick={() => setDraft(changeSavedViewLayout(draft, "board"))}
          >
            <Columns3 size={14} /> {t("views.board")}
          </Button>
          <Button
            size="1"
            variant={draft.layout === "matrix" ? "solid" : "soft"}
            color="gray"
            onClick={() => setDraft(changeSavedViewLayout(draft, "matrix"))}
          >
            <Grid3X3 size={14} /> {t("views.matrix")}
          </Button>
        </div>
        <SettingSelect<ViewGrouping>
          label={t("views.groupBy")}
          description={t("views.level1")}
          value={first}
          options={firstOptions.map((option) => ({ ...option, label: t(option.label) }))}
          onChange={(field) => setDraft(changeViewGrouping(draft, 1, field))}
        />
        <SettingSelect<ViewGrouping>
          label={t("views.groupBy")}
          description={t("views.level2")}
          value={second}
          options={secondOptions
            .filter(
              (option) =>
                option.value === "none" || option.value !== first || option.value === second,
            )
            .map((option) => ({ ...option, label: t(option.label) }))}
          onChange={(field) => setDraft(changeViewGrouping(draft, 2, field))}
        />
        {matrixRowOptions.map(({ value: field }) => {
          const choices = groupChoices[field];
          if (choices.length < 2) return null;
          return (
            <details key={field}>
              <summary>
                {t("views.groupOrder", {
                  field: t(field === "title" && !matrix ? "common.name" : matrixFieldLabels[field]),
                })}
              </summary>
              <Flex direction="column" gap="1" my="2" maxHeight="200px" overflowY="auto">
                {choices.map((choice, index) => (
                  <Flex key={choice.key} align="center" justify="between" gap="2">
                    <Text size="2">{choice.title}</Text>
                    <Flex gap="1">
                      {([-1, 1] as const).map((offset) => (
                        <IconButton
                          key={offset}
                          type="button"
                          size="1"
                          variant="ghost"
                          disabled={index + offset < 0 || index + offset >= choices.length}
                          aria-label={t(offset < 0 ? "views.moveGroupUp" : "views.moveGroupDown", {
                            group: choice.title ?? "",
                          })}
                          onClick={() =>
                            update({
                              matrixGroupOrder: {
                                ...settings.matrixGroupOrder,
                                [field]: moveMatrixGroup(
                                  choices,
                                  settings.matrixGroupOrder?.[field] ?? [],
                                  index,
                                  offset,
                                ),
                              },
                            })
                          }
                        >
                          {offset < 0 ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                        </IconButton>
                      ))}
                    </Flex>
                  </Flex>
                ))}
              </Flex>
            </details>
          );
        })}
        <SettingSelect
          label={t("views.sorting")}
          value={settings.ordering}
          options={orderingOptions.map((option) => ({ ...option, label: t(option.label) }))}
          onChange={(value) => update({ ordering: value })}
        />
        <div className="setting-row">
          <Text size="2">{t("views.direction")}</Text>
          <Button
            size="1"
            variant="soft"
            color="gray"
            onClick={() =>
              update({
                orderDirection: settings.orderDirection === "asc" ? "desc" : "asc",
              })
            }
          >
            {settings.orderDirection === "asc" ? t("views.ascending") : t("views.descending")}
          </Button>
        </div>
        {draft.layout !== "matrix" && (
          <>
            <div className="settings-divider" />
            <SettingSwitch
              label={t("views.showSubtasks")}
              checked={settings.showSubtasks}
              onChange={(checked) => update({ showSubtasks: checked })}
            />
            <SettingSwitch
              label={t("views.emptyGroups")}
              checked={settings.showEmptyGroups}
              onChange={(checked) => update({ showEmptyGroups: checked })}
            />
            <div className="settings-divider" />
            <Text size="2" weight="medium">
              {t("views.showFields")}
            </Text>
            <div className="display-properties">
              {allProperties.map((property) => {
                const active = settings.displayProperties.includes(property);
                return (
                  <button
                    type="button"
                    className={active ? "active" : ""}
                    key={property}
                    onClick={() =>
                      update({
                        displayProperties: active
                          ? settings.displayProperties.filter((item) => item !== property)
                          : [...settings.displayProperties, property],
                      })
                    }
                  >
                    {t(propertyLabels[property])}
                  </button>
                );
              })}
            </div>
          </>
        )}
      </Popover.Content>
    </Popover.Root>
  );
}

function operatorsForField(
  field: FilterField,
): ReadonlyArray<{ label: MessageKey; value: FilterOperator }> {
  if (field === "due_date")
    return [
      { label: "views.operator.before", value: "before" },
      { label: "views.operator.after", value: "after" },
      { label: "views.operator.noDue", value: "is_empty" },
      { label: "views.operator.hasDue", value: "is_not_empty" },
    ];
  if (field === "content")
    return [
      { label: "views.operator.contains", value: "contains" },
      { label: "views.operator.notContains", value: "not_contains" },
    ];
  return [
    { label: "views.operator.is", value: "is" },
    { label: "views.operator.isNot", value: "is_not" },
  ];
}
function entityFilterOptions(
  field: FilterField,
  data: WorkspaceBootstrap,
  t: ReturnType<typeof useI18n>["t"],
): Array<{ label: string; value: string }> {
  if (field === "status")
    return [
      ...mergeLogicalStatuses(data.statuses).map((status) => ({
        label: status.name,
        value: status.key,
      })),
    ];
  if (field === "project")
    return data.projects.map((project) => ({
      label: project.title,
      value: project.id,
    }));
  if (field === "template")
    return [
      ...data.taskSkills.map((taskSkill) => ({
        label: taskSkill.name,
        value: taskSkill.id,
      })),
      { label: t("views.noTemplate"), value: "none" },
    ];
  if (field === "assignee" || field === "creator")
    return [
      {
        label: field === "assignee" ? t("common.notAssigned") : t("activity.unknownUser"),
        value: "none",
      },
      ...data.workspace.members.map((member) => ({
        label: member.displayName,
        value: member.userId,
      })),
    ];
  return [];
}
function initialFilter(
  field: FilterField,
  data: WorkspaceBootstrap,
  t: ReturnType<typeof useI18n>["t"],
): ViewFilter {
  if (field === "due_date") return { field, operator: "is_empty", value: null };
  if (field === "content") return { field, operator: "contains", value: "" };
  return {
    field,
    operator: "is",
    value: entityFilterOptions(field, data, t).at(0)?.value ?? "none",
  };
}
function filterLabel(
  filter: ViewFilter,
  data: WorkspaceBootstrap,
  t: ReturnType<typeof useI18n>["t"],
): string {
  const fieldKey = filterFields.find((item) => item.field === filter.field)?.label;
  const fieldLabel = fieldKey === undefined ? t("views.filter") : t(fieldKey);
  const operatorLabel = operatorsForField(filter.field).find(
    (item) => item.value === filter.operator,
  )?.label;
  const translatedOperator = operatorLabel === undefined ? filter.operator : t(operatorLabel);
  if (filter.operator === "is_empty" || filter.operator === "is_not_empty")
    return `${fieldLabel}: ${translatedOperator}`;
  const normalizedValue =
    filter.field === "status"
      ? normalizeStatusFilterValue(filter.value, data.statuses)
      : filter.value;
  const optionLabel = entityFilterOptions(filter.field, data, t).find(
    (item) => item.value === normalizedValue,
  )?.label;
  return `${fieldLabel} ${translatedOperator.toLocaleLowerCase()} ${optionLabel ?? filter.value ?? "—"}`;
}
