// ПРОТОТИП: вариант A — пошаговый мастер. Удаляется после выбора.

import { useState, type ReactNode } from "react";
import { Link } from "react-router";

import { Button } from "@/components/ui/button";

import { dayLabel, findType, freeSlots, slotRange, type VariantProps } from "./fixtures";
import { Alert, Field, inputClass, PrototypeHeader, Skeleton } from "./primitives";

const steps = ["Тип встречи", "День", "Время", "Данные"];

export function VariantA(props: VariantProps) {
  const { state, days, selection, guest, booking, actions } = props;
  const [step, setStep] = useState(0);

  const type = findType(selection.typeId);
  const day = days.find((item) => item.date === selection.date) ?? null;
  const slots = type && day ? freeSlots(day, type) : [];
  const safeStep = state === "conflict" ? 3 : type ? step : 0;
  const canContinue =
    safeStep === 0 ? Boolean(type) : safeStep === 1 ? Boolean(day) : Boolean(selection.start);

  if (state === "loading") {
    return (
      <Screen>
        <div className="space-y-6">
          <Skeleton className="h-8 w-64" />
          <div className="grid gap-3 sm:grid-cols-3">
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
          </div>
          <Skeleton className="h-10 w-40" />
        </div>
      </Screen>
    );
  }

  if (state === "error") {
    return (
      <Screen>
        <Alert
          action={
            <Button onClick={actions.retry} type="button">
              Повторить
            </Button>
          }
          title="Не удалось загрузить типы встреч"
        >
          Проверьте подключение к сети и попробуйте ещё раз.
        </Alert>
      </Screen>
    );
  }

  if (state === "emptyTypes") {
    return (
      <Screen>
        <Alert tone="info" title="Пока нет типов встреч">
          Администратор ещё не создал ни одного типа встречи. Загляните позже.
        </Alert>
      </Screen>
    );
  }

  if (state === "emptySlots") {
    return (
      <Screen>
        <Alert tone="info" title="На ближайшие 14 дней свободных слотов нет">
          Все слоты заняты или рабочие часы уже прошли. Попробуйте позже.
        </Alert>
      </Screen>
    );
  }

  if (state === "success" && booking) {
    const label = dayLabel(booking.date);

    return (
      <Screen>
        <div className="rounded-xl border p-8 text-center">
          <p className="text-sm font-medium text-emerald-700">Запись подтверждена</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">{booking.typeTitle}</h1>
          <p className="mt-2 text-lg">
            {label.weekday}, {label.day} {label.month},{" "}
            {slotRange(booking.start, booking.durationMinutes)}
          </p>
          <dl className="mx-auto mt-6 max-w-sm space-y-2 text-left text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Имя</dt>
              <dd>{booking.guest.name}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Email</dt>
              <dd>{booking.guest.email}</dd>
            </div>
            {booking.guest.comment ? (
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Комментарий</dt>
                <dd className="text-right">{booking.guest.comment}</dd>
              </div>
            ) : null}
          </dl>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button
              onClick={() => {
                setStep(0);
                actions.reset();
              }}
              type="button"
            >
              Записаться ещё
            </Button>
            <Button asChild variant="outline">
              <Link to="/">На главную</Link>
            </Button>
          </div>
        </div>
      </Screen>
    );
  }

  return (
    <Screen>
      <h1 className="text-3xl font-semibold tracking-tight">Запись на звонок</h1>
      <p className="mt-1 text-muted-foreground">
        Четыре шага: тип встречи, день, время и данные гостя.
      </p>

      <ol className="mt-8 grid grid-cols-4 gap-2">
        {steps.map((label, index) => (
          <li className="space-y-2" key={label}>
            <div className="flex items-center gap-2">
              <span
                className={
                  index <= safeStep
                    ? "grid size-7 place-items-center rounded-full bg-primary text-xs font-medium text-primary-foreground"
                    : "grid size-7 place-items-center rounded-full bg-secondary text-xs font-medium text-muted-foreground"
                }
              >
                {index + 1}
              </span>
              <span className="hidden text-xs font-medium sm:block">{label}</span>
            </div>
            <div
              className={index <= safeStep ? "h-1 rounded bg-primary" : "h-1 rounded bg-secondary"}
            />
          </li>
        ))}
      </ol>

      <div className="mt-8">
        {safeStep === 0 ? (
          <fieldset className="space-y-3">
            <legend className="text-lg font-medium">Выберите тип встречи</legend>
            {props.meetingTypes.map((item) => (
              <button
                aria-pressed={selection.typeId === item.id}
                className={
                  selection.typeId === item.id
                    ? "w-full rounded-lg border-2 border-primary p-4 text-left"
                    : "w-full rounded-lg border p-4 text-left hover:border-foreground/30"
                }
                key={item.id}
                onClick={() => actions.selectType(item.id)}
                type="button"
              >
                <span className="flex items-baseline justify-between gap-4">
                  <span className="font-medium">{item.title}</span>
                  <span className="text-sm text-muted-foreground">{item.durationMinutes} мин</span>
                </span>
                <span className="mt-1 block text-sm text-muted-foreground">{item.description}</span>
              </button>
            ))}
          </fieldset>
        ) : null}

        {safeStep === 1 && type ? (
          <fieldset>
            <legend className="text-lg font-medium">Выберите день</legend>
            <div className="mt-3 grid grid-cols-7 gap-2">
              {days.map((item) => {
                const label = dayLabel(item.date);
                const count = freeSlots(item, type).length;
                const disabled = count === 0;

                return (
                  <button
                    aria-pressed={selection.date === item.date}
                    className={
                      disabled
                        ? "cursor-not-allowed rounded-lg border border-dashed p-2 text-center text-muted-foreground/50"
                        : selection.date === item.date
                          ? "rounded-lg border-2 border-primary p-2 text-center"
                          : "rounded-lg border p-2 text-center hover:border-foreground/30"
                    }
                    disabled={disabled}
                    key={item.date}
                    onClick={() => actions.selectDate(item.date)}
                    type="button"
                  >
                    <span className="block text-xs">{label.weekday}</span>
                    <span className="block text-lg font-medium">{label.day}</span>
                    <span className="block text-[11px] text-muted-foreground">
                      {disabled ? "нет" : `${count} слотов`}
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>
        ) : null}

        {safeStep === 2 && type ? (
          <fieldset>
            <legend className="text-lg font-medium">Выберите время</legend>
            <p className="mt-1 text-sm text-muted-foreground">
              {type.title} · {type.durationMinutes} мин · {day ? dayLabel(day.date).day : ""}{" "}
              {day ? dayLabel(day.date).month : ""}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {slots.map((start) => (
                <button
                  aria-pressed={selection.start === start}
                  className={
                    selection.start === start
                      ? "rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
                      : "rounded-md border px-4 py-2 text-sm hover:border-foreground/30"
                  }
                  key={start}
                  onClick={() => actions.selectStart(start)}
                  type="button"
                >
                  {start}
                </button>
              ))}
            </div>
          </fieldset>
        ) : null}

        {safeStep === 3 && type ? (
          <form
            className="space-y-4"
            onSubmit={(event) => {
              event.preventDefault();
              actions.submit();
            }}
          >
            <p className="text-lg font-medium">Ваши данные</p>
            <p className="text-sm text-muted-foreground">
              {type.title} · {day ? dayLabel(day.date).day : ""}{" "}
              {day ? dayLabel(day.date).month : ""}
              {selection.start ? `, ${selection.start}` : ""}
            </p>

            {state === "conflict" ? (
              <Alert title="Это время уже недоступно">
                Обновите список слотов и выберите другое. Введённые данные сохранены.
              </Alert>
            ) : null}

            <Field id="a-name" label="Имя">
              <input
                className={inputClass}
                id="a-name"
                onChange={(event) => actions.changeGuest("name", event.target.value)}
                required
                value={guest.name}
              />
            </Field>
            <Field id="a-email" label="Email">
              <input
                className={inputClass}
                id="a-email"
                onChange={(event) => actions.changeGuest("email", event.target.value)}
                required
                type="email"
                value={guest.email}
              />
            </Field>
            <Field hint="Необязательно, до 500 символов" id="a-comment" label="Комментарий">
              <textarea
                className="min-h-24 w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                id="a-comment"
                maxLength={500}
                onChange={(event) => actions.changeGuest("comment", event.target.value)}
                value={guest.comment}
              />
            </Field>
            {state === "conflict" ? (
              <Button
                onClick={() => {
                  setStep(2);
                  actions.retry();
                }}
                type="button"
              >
                Обновить слоты
              </Button>
            ) : (
              <Button type="submit">Подтвердить запись</Button>
            )}
          </form>
        ) : null}
      </div>

      <div className="mt-8 flex justify-between border-t pt-4">
        <Button
          disabled={safeStep === 0}
          onClick={() => setStep((value) => value - 1)}
          type="button"
          variant="outline"
        >
          Назад
        </Button>
        {safeStep < 3 ? (
          <Button
            disabled={!canContinue}
            onClick={() => setStep((value) => value + 1)}
            type="button"
          >
            Далее
          </Button>
        ) : null}
      </div>
    </Screen>
  );
}

function Screen({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background pb-24">
      <PrototypeHeader />
      <main className="mx-auto max-w-2xl px-6 py-10">{children}</main>
    </div>
  );
}
