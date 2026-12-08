import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type FormEvent, useState } from "react";

import {
  apiCreateMeetingType,
  type CreateMeetingTypeRequest,
  type MeetingDuration,
  type ValidationIssue,
} from "@app/api-client";

import { FormField } from "@/components/FormField";
import { SuccessBanner } from "@/components/SuccessBanner";
import { Button } from "@/components/ui/button";
import { isErrorResponse } from "@/lib/api";
import {
  meetingTypeFieldMessages,
  validateMeetingTypeDraft,
  type MeetingTypeField,
  type MeetingTypeFieldErrors,
} from "@/lib/meeting-type-validation";
import { meetingTypesQueryKey } from "@/queries/meeting-types";

const DEFAULT_DURATION: MeetingDuration = 30;
const DURATION_OPTIONS: MeetingDuration[] = Array.from(
  { length: 16 },
  (_unused, index) => (15 + index * 15) as MeetingDuration,
);

const controlClassName =
  "w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive";

function fieldErrorsFromDetails(details: ValidationIssue[] | undefined): MeetingTypeFieldErrors {
  const errors: MeetingTypeFieldErrors = {};

  for (const issue of details ?? []) {
    if (issue.field in meetingTypeFieldMessages) {
      errors[issue.field as MeetingTypeField] = issue.message;
    }
  }

  return errors;
}

export function CreateMeetingTypeForm() {
  const queryClient = useQueryClient();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [durationMinutes, setDurationMinutes] = useState<MeetingDuration>(DEFAULT_DURATION);
  const [fieldErrors, setFieldErrors] = useState<MeetingTypeFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: async (input: CreateMeetingTypeRequest) => {
      const { data, error } = await apiCreateMeetingType({ body: input });

      if (error) {
        throw error;
      }

      if (!data) {
        throw new Error("Meeting type response is empty");
      }

      return data;
    },
    onSuccess: (created) => {
      setSuccessMessage(`Тип встречи «${created.title}» создан`);
      setFieldErrors({});
      setFormError(null);
      setTitle("");
      setDescription("");
      setDurationMinutes(DEFAULT_DURATION);
      void queryClient.invalidateQueries({ queryKey: meetingTypesQueryKey });
    },
    onError: (error) => {
      setSuccessMessage(null);

      if (isErrorResponse(error)) {
        setFormError(error.error.message);
        setFieldErrors(fieldErrorsFromDetails(error.error.details));
        return;
      }

      setFormError("Не удалось создать тип встречи. Попробуйте ещё раз.");
      setFieldErrors({});
    },
  });

  function clearFieldError(field: MeetingTypeField) {
    setFieldErrors((current) => {
      if (!current[field]) {
        return current;
      }

      const next = { ...current };
      delete next[field];
      return next;
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedTitle = title.trim();
    const trimmedDescription = description.trim();
    const errors = validateMeetingTypeDraft(trimmedTitle, trimmedDescription);

    setSuccessMessage(null);

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setFormError(null);
      return;
    }

    setFieldErrors({});
    setFormError(null);

    mutation.mutate({
      title: trimmedTitle,
      ...(trimmedDescription ? { description: trimmedDescription } : {}),
      durationMinutes,
    });
  }

  return (
    <form className="space-y-4" noValidate onSubmit={handleSubmit}>
      {formError ? (
        <div
          aria-live="assertive"
          className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
          role="alert"
        >
          {formError}
        </div>
      ) : null}
      {successMessage ? <SuccessBanner message={successMessage} /> : null}

      <FormField error={fieldErrors.title} id="meeting-type-title" label="Название">
        <input
          aria-describedby={fieldErrors.title ? "meeting-type-title-error" : undefined}
          aria-invalid={Boolean(fieldErrors.title)}
          autoComplete="off"
          className={controlClassName}
          id="meeting-type-title"
          onChange={(event) => {
            setTitle(event.target.value);
            clearFieldError("title");
          }}
          type="text"
          value={title}
        />
      </FormField>

      <FormField error={fieldErrors.description} id="meeting-type-description" label="Описание">
        <textarea
          aria-describedby={fieldErrors.description ? "meeting-type-description-error" : undefined}
          aria-invalid={Boolean(fieldErrors.description)}
          className={controlClassName}
          id="meeting-type-description"
          onChange={(event) => {
            setDescription(event.target.value);
            clearFieldError("description");
          }}
          rows={3}
          value={description}
        />
      </FormField>

      <FormField
        error={fieldErrors.durationMinutes}
        id="meeting-type-duration"
        label="Длительность"
      >
        <select
          aria-describedby={fieldErrors.durationMinutes ? "meeting-type-duration-error" : undefined}
          aria-invalid={Boolean(fieldErrors.durationMinutes)}
          className={controlClassName}
          id="meeting-type-duration"
          onChange={(event) => {
            setDurationMinutes(Number(event.target.value) as MeetingDuration);
            clearFieldError("durationMinutes");
          }}
          value={durationMinutes}
        >
          {DURATION_OPTIONS.map((minutes) => (
            <option key={minutes} value={minutes}>
              {minutes} мин
            </option>
          ))}
        </select>
      </FormField>

      <Button disabled={mutation.isPending} type="submit">
        Создать тип встречи
      </Button>
    </form>
  );
}
