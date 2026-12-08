// ПРОТОТИП: вариант B — трёхпанельная панель. Удаляется после выбора.

import { Link } from "react-router";

import { Button } from "@/components/ui/button";

import {
  dayLabel,
  findType,
  freeSlots,
  slotRange,
  type DayFixture,
  type VariantProps,
} from "./fixtures";
import { Alert, Field, inputClass, PrototypeHeader, Skeleton } from "./primitives";

export function VariantB(props: VariantProps) {
  const { state, selection, guest, booking, actions } = props;
  const type = findType(selection.typeId);
  const day = props.days.find((item) => item.date === selection.date) ?? null;
  const days: DayFixture[] =
    state === "emptySlots" ? props.days.map((item) => ({ ...item, slots: [] })) : props.days;
  const slots = type && day ? freeSlots(day, type) : [];
  const bookingLabel = booking ? dayLabel(booking.date) : null;

  return (
    <div className="min-h-screen bg-background pb-24">
      <PrototypeHeader />
      <main className="mx-auto max-w-6xl px-6 py-8">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">Запись на звонок</h1>
            <p className="mt-1 text-muted-foreground">
              Выберите тип встречи, день и время в одной панели.
            </p>
          </div>
        </div>

        {state === "success" && booking && bookingLabel ? (
          <div
            className="mt-6 flex items-start gap-4 rounded-xl border border-emerald-600/40 bg-emerald-50 p-5"
            role="status"
          >
            <span
              aria-hidden
              className="grid size-10 shrink-0 place-items-center rounded-full bg-emerald-600 text-xl font-semibold text-white"
            >
              ✓
            </span>
            <div className="min-w-0">
              <p className="text-xl font-semibold text-emerald-950">Запись подтверждена</p>
              <p className="mt-1 text-sm text-emerald-900/80">
                {booking.typeTitle} · {bookingLabel.weekday}, {bookingLabel.day}{" "}
                {bookingLabel.month}, {slotRange(booking.start, booking.durationMinutes)}
              </p>
              <p className="mt-1 text-sm text-emerald-900/70">Детали записи — в панели справа.</p>
            </div>
          </div>
        ) : null}

        {state === "loading" ? (
          <div className="mt-8 grid gap-4 md:grid-cols-[2fr_5fr_5fr]">
            <Skeleton className="h-64" />
            <Skeleton className="h-64" />
            <Skeleton className="h-64" />
          </div>
        ) : null}

        {state === "error" ? (
          <div className="mt-8">
            <Alert
              action={
                <Button onClick={actions.retry} type="button">
                  Повторить
                </Button>
              }
              title="Не удалось загрузить данные"
            >
              Проверьте подключение к сети и попробуйте ещё раз.
            </Alert>
          </div>
        ) : null}

        {state === "emptyTypes" ? (
          <div className="mt-8">
            <Alert tone="info" title="Пока нет типов встреч">
              Администратор ещё не создал ни одного типа встречи. Загляните позже.
            </Alert>
          </div>
        ) : null}

        {state !== "loading" && state !== "error" && state !== "emptyTypes" ? (
          <div className="mt-8 grid gap-4 md:grid-cols-[2fr_5fr_5fr]">
            <section aria-label="Типы встреч" className="rounded-xl border p-3">
              <h2 className="px-1 text-sm font-medium text-muted-foreground">Типы встреч</h2>
              <div className="mt-2 space-y-2">
                {props.meetingTypes.map((item) => (
                  <button
                    aria-pressed={selection.typeId === item.id}
                    className={
                      selection.typeId === item.id
                        ? "w-full rounded-lg border-2 border-primary p-3 text-left"
                        : "w-full rounded-lg border p-3 text-left hover:border-foreground/30"
                    }
                    key={item.id}
                    onClick={() => actions.selectType(item.id)}
                    type="button"
                  >
                    <span className="block font-medium">{item.title}</span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">
                      {item.durationMinutes} мин
                    </span>
                  </button>
                ))}
              </div>
            </section>

            <section aria-label="Календарь" className="rounded-xl border p-3">
              <div className="flex items-center justify-between px-1">
                <h2 className="text-sm font-medium text-muted-foreground">Ближайшие 14 дней</h2>
                {type ? <span className="text-xs text-muted-foreground">{type.title}</span> : null}
              </div>

              {state === "emptySlots" ? (
                <p className="mt-3 rounded-lg bg-secondary/60 p-3 text-sm text-muted-foreground">
                  На ближайшие 14 дней свободных слотов нет.
                </p>
              ) : null}

              <div className="mt-3 grid grid-cols-7 gap-1.5">
                {days.map((item) => {
                  const label = dayLabel(item.date);
                  const count = type ? freeSlots(item, type).length : 0;
                  const disabled = !type || count === 0;

                  return (
                    <button
                      aria-label={`${label.weekday}, ${label.day} ${label.month}`}
                      aria-pressed={selection.date === item.date}
                      className={
                        disabled
                          ? "aspect-square rounded-lg border border-dashed p-1 text-center text-muted-foreground/40"
                          : selection.date === item.date
                            ? "aspect-square rounded-lg border-2 border-primary p-1 text-center"
                            : "aspect-square rounded-lg border p-1 text-center hover:border-foreground/30"
                      }
                      disabled={disabled}
                      key={item.date}
                      onClick={() => actions.selectDate(item.date)}
                      type="button"
                    >
                      <span className="block text-[11px] uppercase">{label.weekday}</span>
                      <span className="block text-lg font-medium leading-tight">{label.day}</span>
                      <span className="block text-[10px] text-muted-foreground">
                        {disabled && type ? "нет" : type ? `${count}` : "—"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            <section aria-label="Время и данные" className="rounded-xl border p-3">
              {state === "success" && booking ? (
                <Confirmation booking={booking} onReset={actions.reset} />
              ) : (
                <>
                  <h2 className="px-1 text-sm font-medium text-muted-foreground">Слот и данные</h2>

                  {!type ? (
                    <p className="mt-3 rounded-lg bg-secondary/60 p-3 text-sm text-muted-foreground">
                      Начните с типа встречи.
                    </p>
                  ) : null}

                  {type && !day ? (
                    <p className="mt-3 rounded-lg bg-secondary/60 p-3 text-sm text-muted-foreground">
                      Выберите день в календаре.
                    </p>
                  ) : null}

                  {type && day ? (
                    <>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {slots.map((start) => (
                          <button
                            aria-pressed={selection.start === start}
                            className={
                              selection.start === start
                                ? "rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground"
                                : "rounded-md border px-3 py-1.5 text-xs hover:border-foreground/30"
                            }
                            key={start}
                            onClick={() => actions.selectStart(start)}
                            type="button"
                          >
                            {start}
                          </button>
                        ))}
                      </div>

                      {slots.length === 0 ? (
                        <p className="mt-3 rounded-lg bg-secondary/60 p-3 text-sm text-muted-foreground">
                          На этот день слотов нет.
                        </p>
                      ) : null}

                      {selection.start ? (
                        <form
                          className="mt-4 space-y-3 border-t pt-4"
                          onSubmit={(event) => {
                            event.preventDefault();
                            actions.submit();
                          }}
                        >
                          <p className="text-xs text-muted-foreground">
                            {type.title} · {slotRange(selection.start, type.durationMinutes)}
                          </p>

                          {state === "conflict" ? (
                            <Alert title="Это время уже недоступно">
                              Обновите список слотов и выберите другое. Данные сохранены.
                            </Alert>
                          ) : null}

                          <Field id="b-name" label="Имя">
                            <input
                              className={inputClass}
                              id="b-name"
                              onChange={(event) => actions.changeGuest("name", event.target.value)}
                              required
                              value={guest.name}
                            />
                          </Field>
                          <Field id="b-email" label="Email">
                            <input
                              className={inputClass}
                              id="b-email"
                              onChange={(event) => actions.changeGuest("email", event.target.value)}
                              required
                              type="email"
                              value={guest.email}
                            />
                          </Field>
                          <Field id="b-comment" label="Комментарий">
                            <textarea
                              className="min-h-16 w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                              id="b-comment"
                              maxLength={500}
                              onChange={(event) =>
                                actions.changeGuest("comment", event.target.value)
                              }
                              value={guest.comment}
                            />
                          </Field>
                          {state === "conflict" ? (
                            <Button className="w-full" onClick={actions.retry} type="button">
                              Обновить слоты
                            </Button>
                          ) : (
                            <Button className="w-full" type="submit">
                              Подтвердить
                            </Button>
                          )}
                        </form>
                      ) : null}
                    </>
                  ) : null}
                </>
              )}
            </section>
          </div>
        ) : null}
      </main>
    </div>
  );
}

function Confirmation({
  booking,
  onReset,
}: {
  booking: NonNullable<VariantProps["booking"]>;
  onReset: () => void;
}) {
  const label = dayLabel(booking.date);

  return (
    <div className="flex h-full flex-col">
      <p className="flex items-center gap-2 text-sm font-semibold text-emerald-700">
        <span
          aria-hidden
          className="grid size-5 place-items-center rounded-full bg-emerald-600 text-[11px] text-white"
        >
          ✓
        </span>
        Детали записи
      </p>
      <h2 className="mt-2 text-xl font-semibold">{booking.typeTitle}</h2>
      <p className="mt-1 text-sm">
        {label.weekday}, {label.day} {label.month} ·{" "}
        {slotRange(booking.start, booking.durationMinutes)}
      </p>
      <dl className="mt-4 space-y-1 text-sm">
        <div className="flex justify-between gap-2">
          <dt className="text-muted-foreground">Имя</dt>
          <dd>{booking.guest.name}</dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-muted-foreground">Email</dt>
          <dd className="truncate">{booking.guest.email}</dd>
        </div>
      </dl>
      <div className="mt-auto space-y-2 pt-4">
        <Button className="w-full" onClick={onReset} type="button">
          Записаться ещё
        </Button>
        <Button asChild className="w-full" variant="outline">
          <Link to="/">На главную</Link>
        </Button>
      </div>
    </div>
  );
}
