// ПРОТОТИП: логика и поля формы Meeting Type, общие для вариантов админки.

import { useState } from "react";

import { durations, emptyDraft, type Draft, type ValidationIssue } from "./fixtures";
import { Field, inputClass } from "./primitives";

export function useMeetingTypeForm(serverIssues: ValidationIssue[]) {
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [clientIssues, setClientIssues] = useState<ValidationIssue[]>([]);

  const issues = [...clientIssues];

  for (const issue of serverIssues) {
    if (!issues.some((item) => item.field === issue.field)) {
      issues.push(issue);
    }
  }

  function update(field: keyof Draft, value: string | number) {
    setDraft((current) => ({ ...current, [field]: value }));
  }

  function submit(onValid: (draft: Draft) => void) {
    const found: ValidationIssue[] = [];
    const title = draft.title.trim();
    const description = draft.description.trim();

    if (!title) {
      found.push({ field: "title", message: "Укажите название" });
    } else if (title.length > 100) {
      found.push({ field: "title", message: "Название не длиннее 100 символов" });
    }

    if (description.length > 500) {
      found.push({ field: "description", message: "Описание не длиннее 500 символов" });
    }

    setClientIssues(found);

    if (found.length > 0) {
      return;
    }

    onValid({ title, description, durationMinutes: draft.durationMinutes });
    setDraft(emptyDraft);
  }

  return { draft, issues, update, submit };
}

export function MeetingTypeFields({
  idPrefix,
  draft,
  issues,
  onChange,
}: {
  idPrefix: string;
  draft: Draft;
  issues: ValidationIssue[];
  onChange: (field: keyof Draft, value: string | number) => void;
}) {
  const errorFor = (field: string) => issues.find((issue) => issue.field === field)?.message;

  return (
    <div className="space-y-4">
      <Field id={`${idPrefix}-title`} label="Название">
        <input
          aria-describedby={errorFor("title") ? `${idPrefix}-title-error` : undefined}
          aria-invalid={Boolean(errorFor("title"))}
          className={inputClass}
          id={`${idPrefix}-title`}
          maxLength={100}
          onChange={(event) => onChange("title", event.target.value)}
          value={draft.title}
        />
        {errorFor("title") ? (
          <p className="text-xs text-destructive" id={`${idPrefix}-title-error`} role="alert">
            {errorFor("title")}
          </p>
        ) : null}
      </Field>

      <Field hint="Необязательно, до 500 символов" id={`${idPrefix}-description`} label="Описание">
        <textarea
          aria-describedby={errorFor("description") ? `${idPrefix}-description-error` : undefined}
          aria-invalid={Boolean(errorFor("description"))}
          className="min-h-24 w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
          id={`${idPrefix}-description`}
          maxLength={500}
          onChange={(event) => onChange("description", event.target.value)}
          value={draft.description}
        />
        {errorFor("description") ? (
          <p className="text-xs text-destructive" id={`${idPrefix}-description-error`} role="alert">
            {errorFor("description")}
          </p>
        ) : null}
      </Field>

      <Field id={`${idPrefix}-duration`} label="Длительность">
        <select
          className={inputClass}
          id={`${idPrefix}-duration`}
          onChange={(event) => onChange("durationMinutes", Number(event.target.value))}
          value={draft.durationMinutes}
        >
          {durations.map((minutes) => (
            <option key={minutes} value={minutes}>
              {minutes} минут
            </option>
          ))}
        </select>
      </Field>
    </div>
  );
}
