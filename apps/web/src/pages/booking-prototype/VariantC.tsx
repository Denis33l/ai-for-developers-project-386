// ПРОТОТИП: вариант C — лента дней и выдвижная форма. Удаляется после выбора.

import { useState } from "react";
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

export function VariantC(props: VariantProps) {
  const { state, selection, guest, booking, actions } = props;
  const [open, setOpen] = useState(false);
  const drawerOpen = open || state === "conflict";

  function closeDrawer() {
    if (state === "conflict") {
      actions.retry();
      return;
    }

    setOpen(false);
  }

  const type = findType(selection.typeId);
  const day = props.days.find((item) => item.date === selection.date) ?? null;
  const days: DayFixture[] =
    state === "emptySlots" ? props.days.map((item) => ({ ...item, slots: [] })) : props.days;

  return (
    <div className="min-h-screen bg-background pb-24">
      <PrototypeHeader />
      <main className="mx-auto max-w-3xl px-6 py-8">
        <h1 className="text-3xl font-semibold tracking-tight">Запись на звонок</h1>
        <p className="mt-1 text-muted-foreground">Лента ближайших 14 дней, слоты — в один клик.</p>

        {state === "loading" ? (
          <div className="mt-8 space-y-3">
            <Skeleton className="h-10 w-52" />
            {Array.from({ length: 6 }, (_, index) => (
              <Skeleton className="h-16" key={index} />
            ))}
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
              title="Не удалось загрузить слоты"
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

        {state === "success" && booking ? (
          <Confirmation
            booking={booking}
            onReset={() => {
              setOpen(false);
              actions.reset();
            }}
          />
        ) : null}

        {state !== "loading" &&
        state !== "error" &&
        state !== "emptyTypes" &&
        state !== "success" ? (
          <>
            <div aria-label="Тип встречи" className="mt-6 flex flex-wrap gap-2" role="group">
              {props.meetingTypes.map((item) => (
                <button
                  aria-pressed={selection.typeId === item.id}
                  className={
                    selection.typeId === item.id
                      ? "rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
                      : "rounded-full border px-4 py-2 text-sm hover:border-foreground/30"
                  }
                  key={item.id}
                  onClick={() => actions.selectType(item.id)}
                  type="button"
                >
                  {item.title} · {item.durationMinutes} мин
                </button>
              ))}
            </div>

            {state === "emptySlots" ? (
              <div className="mt-4">
                <Alert tone="info" title="На ближайшие 14 дней свободных слотов нет" />
              </div>
            ) : null}

            {!type ? (
              <p className="mt-3 text-sm text-muted-foreground">
                Выберите тип встречи, чтобы увидеть свободные слоты.
              </p>
            ) : null}

            <div className="mt-4">
              {days.map((item) => {
                const label = dayLabel(item.date);
                const starts = type ? freeSlots(item, type) : [];

                return (
                  <section
                    className="grid gap-2 border-t py-4 sm:grid-cols-[8rem_1fr] sm:items-start"
                    key={item.date}
                  >
                    <h2 className="text-sm">
                      <span className="block font-medium capitalize">
                        {label.weekday}, {label.day}
                      </span>
                      <span className="block text-muted-foreground">{label.month}</span>
                    </h2>
                    <div className="flex flex-wrap gap-2">
                      {!type ? (
                        <span className="text-sm text-muted-foreground/40">—</span>
                      ) : starts.length === 0 ? (
                        <span className="text-sm text-muted-foreground/60">нет слотов</span>
                      ) : (
                        starts.map((start) => (
                          <button
                            aria-pressed={selection.start === start && selection.date === item.date}
                            className={
                              selection.start === start && selection.date === item.date
                                ? "rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground"
                                : "rounded-md border px-3 py-1.5 text-sm hover:border-foreground/30"
                            }
                            key={start}
                            onClick={() => {
                              actions.selectDate(item.date);
                              actions.selectStart(start);
                              setOpen(true);
                            }}
                            type="button"
                          >
                            {start}
                          </button>
                        ))
                      )}
                    </div>
                  </section>
                );
              })}
            </div>
          </>
        ) : null}
      </main>

      {drawerOpen && state !== "success" && type && day && selection.start ? (
        <>
          <button
            aria-label="Закрыть форму"
            className="fixed inset-0 z-30 bg-black/20"
            onClick={closeDrawer}
            type="button"
          />
          <aside
            aria-label="Данные гостя"
            className="fixed inset-y-0 right-0 z-40 w-full overflow-y-auto border-l bg-background p-6 shadow-xl sm:max-w-md"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold">{type.title}</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {dayLabel(day.date).weekday}, {dayLabel(day.date).day} {dayLabel(day.date).month}{" "}
                  · {slotRange(selection.start, type.durationMinutes)}
                </p>
              </div>
              <button
                aria-label="Закрыть"
                className="grid size-8 place-items-center rounded-full hover:bg-secondary"
                onClick={closeDrawer}
                type="button"
              >
                ✕
              </button>
            </div>

            {state === "conflict" ? (
              <div className="mt-4">
                <Alert title="Это время уже недоступно">
                  Обновите список слотов и выберите другое. Введённые данные сохранены.
                </Alert>
              </div>
            ) : null}

            <form
              className="mt-6 space-y-4"
              onSubmit={(event) => {
                event.preventDefault();
                actions.submit();
              }}
            >
              <Field id="c-name" label="Имя">
                <input
                  className={inputClass}
                  id="c-name"
                  onChange={(event) => actions.changeGuest("name", event.target.value)}
                  required
                  value={guest.name}
                />
              </Field>
              <Field id="c-email" label="Email">
                <input
                  className={inputClass}
                  id="c-email"
                  onChange={(event) => actions.changeGuest("email", event.target.value)}
                  required
                  type="email"
                  value={guest.email}
                />
              </Field>
              <Field hint="Необязательно" id="c-comment" label="Комментарий">
                <textarea
                  className="min-h-20 w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  id="c-comment"
                  maxLength={500}
                  onChange={(event) => actions.changeGuest("comment", event.target.value)}
                  value={guest.comment}
                />
              </Field>
              {state === "conflict" ? (
                <Button className="w-full" onClick={actions.retry} type="button">
                  Обновить слоты
                </Button>
              ) : (
                <Button className="w-full" type="submit">
                  Подтвердить запись
                </Button>
              )}
            </form>
          </aside>
        </>
      ) : null}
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
    <div className="mt-8 rounded-xl border-l-4 border-emerald-600 bg-emerald-50 p-6">
      <p className="text-sm font-medium text-emerald-800">Вы записаны</p>
      <h2 className="mt-1 text-2xl font-semibold">{booking.typeTitle}</h2>
      <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-emerald-900/60">Когда</dt>
          <dd>
            {label.weekday}, {label.day} {label.month},{" "}
            {slotRange(booking.start, booking.durationMinutes)}
          </dd>
        </div>
        <div>
          <dt className="text-emerald-900/60">Кому</dt>
          <dd>
            {booking.guest.name}, {booking.guest.email}
          </dd>
        </div>
        {booking.guest.comment ? (
          <div className="sm:col-span-2">
            <dt className="text-emerald-900/60">Комментарий</dt>
            <dd>{booking.guest.comment}</dd>
          </div>
        ) : null}
      </dl>
      <div className="mt-6 flex flex-wrap gap-2">
        <Button onClick={onReset} type="button">
          Записаться ещё
        </Button>
        <Button asChild variant="outline">
          <Link to="/">На главную</Link>
        </Button>
      </div>
    </div>
  );
}
