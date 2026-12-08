// ПРОТОТИП: вариант C — таблица встреч и форма в шторке.

import { useState } from "react";

import { Button } from "@/components/ui/button";

import { dayLabel, serverIssues as serverIssueList, type AdminVariantProps } from "./fixtures";
import { MeetingTypeFields, useMeetingTypeForm } from "./form";
import { Alert, PrototypeHeader, Skeleton } from "./primitives";

export function VariantC({
  state,
  types,
  bookings,
  lastCreated,
  refreshedAt,
  actions,
}: AdminVariantProps) {
  const [open, setOpen] = useState(false);
  const drawerOpen = open || state === "createError";
  const form = useMeetingTypeForm(state === "createError" ? serverIssueList : []);

  function closeDrawer() {
    if (state === "createError") {
      actions.reset();
      return;
    }

    setOpen(false);
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      <PrototypeHeader />
      <main className="mx-auto max-w-6xl px-6 py-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">Админка</h1>
            <p className="mt-1 text-muted-foreground">
              Все встречи — в одной таблице, создание типа — в шторке.
            </p>
          </div>
          <Button onClick={() => setOpen(true)} type="button">
            Создать тип встречи
          </Button>
        </div>

        {state === "created" && lastCreated ? (
          <div className="mt-6">
            <Alert tone="success" title={`Тип встречи «${lastCreated.title}» создан`}>
              Он сразу доступен гостям на странице записи.
            </Alert>
          </div>
        ) : null}

        <div className="mt-6 flex flex-wrap items-center gap-2">
          <span className="text-sm font-medium text-muted-foreground">Типы встреч:</span>
          {types.length === 0 ? (
            <span className="text-sm text-muted-foreground">пока нет</span>
          ) : (
            types.map((type) => (
              <span className="rounded-full border bg-secondary/40 px-3 py-1 text-sm" key={type.id}>
                {type.title} · {type.durationMinutes} мин
              </span>
            ))
          )}
        </div>

        {state === "loading" ? (
          <div className="mt-6 space-y-2">
            <Skeleton className="h-10" />
            {Array.from({ length: 5 }, (_, index) => (
              <Skeleton className="h-12" key={index} />
            ))}
          </div>
        ) : null}

        {state === "error" ? (
          <div className="mt-6">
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

        {state !== "loading" && state !== "error" ? (
          <section aria-labelledby="c-bookings" className="mt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-medium" id="c-bookings">
                Предстоящие встречи
              </h2>
              <div className="flex items-center gap-3">
                {refreshedAt ? (
                  <span className="text-xs text-muted-foreground">Обновлено в {refreshedAt}</span>
                ) : null}
                <Button onClick={actions.refresh} type="button" variant="outline">
                  Обновить
                </Button>
              </div>
            </div>

            {bookings.length === 0 ? (
              <p className="mt-3 rounded-lg bg-secondary/60 p-3 text-sm text-muted-foreground">
                Пока нет предстоящих встреч.
              </p>
            ) : (
              <div className="mt-3 overflow-x-auto rounded-xl border">
                <table className="w-full text-sm">
                  <thead className="bg-secondary/40">
                    <tr className="text-left text-xs uppercase tracking-wide text-muted-foreground">
                      <th className="px-3 py-2 font-medium">ID</th>
                      <th className="px-3 py-2 font-medium">Когда</th>
                      <th className="px-3 py-2 font-medium">Тип</th>
                      <th className="px-3 py-2 font-medium">Гость</th>
                      <th className="px-3 py-2 font-medium">Комментарий</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.map((booking) => {
                      const label = dayLabel(booking.date);

                      return (
                        <tr className="border-t" key={booking.id}>
                          <td className="whitespace-nowrap px-3 py-2 font-mono text-xs text-muted-foreground">
                            {booking.id}
                          </td>
                          <td className="whitespace-nowrap px-3 py-2">
                            {label.weekday}, {label.day} {label.month}
                            <span className="block text-xs text-muted-foreground">
                              {booking.start}–{booking.end}
                            </span>
                          </td>
                          <td className="whitespace-nowrap px-3 py-2">{booking.typeTitle}</td>
                          <td className="px-3 py-2">
                            <span className="font-medium">{booking.guest.name}</span>
                            <span className="block text-xs text-muted-foreground">
                              {booking.guest.email}
                            </span>
                          </td>
                          <td className="max-w-56 px-3 py-2 text-muted-foreground">
                            {booking.guest.comment ?? "—"}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        ) : null}
      </main>

      {drawerOpen ? (
        <>
          <button
            aria-label="Закрыть форму"
            className="fixed inset-0 z-30 bg-black/20"
            onClick={closeDrawer}
            type="button"
          />
          <aside
            aria-label="Новый тип встречи"
            className="fixed inset-y-0 right-0 z-40 w-full overflow-y-auto border-l bg-background p-6 shadow-xl sm:max-w-md"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold">Новый тип встречи</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Название, описание и длительность.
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

            {state === "createError" ? (
              <div className="mt-4">
                <Alert title="Проверьте заполнение формы">
                  Сервер отклонил запрос: исправьте отмеченные поля.
                </Alert>
              </div>
            ) : null}

            <form
              className="mt-6 space-y-4"
              onSubmit={(event) => {
                event.preventDefault();
                form.submit(actions.createType);
              }}
            >
              <MeetingTypeFields
                draft={form.draft}
                idPrefix="c-form"
                issues={form.issues}
                onChange={form.update}
              />
              <Button className="w-full" type="submit">
                Создать тип встречи
              </Button>
            </form>
          </aside>
        </>
      ) : null}
    </div>
  );
}
