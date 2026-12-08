// ПРОТОТИП: вариант B — рабочая панель с формой слева и лентой встреч справа.

import { Button } from "@/components/ui/button";

import { dayLabel, serverIssues as serverIssueList, type AdminVariantProps } from "./fixtures";
import { MeetingTypeFields, useMeetingTypeForm } from "./form";
import { Alert, PrototypeHeader, Skeleton } from "./primitives";

export function VariantB({
  state,
  types,
  bookings,
  lastCreated,
  refreshedAt,
  actions,
}: AdminVariantProps) {
  const form = useMeetingTypeForm(state === "createError" ? serverIssueList : []);

  return (
    <div className="min-h-screen bg-background pb-24">
      <PrototypeHeader />
      <main className="mx-auto max-w-6xl px-6 py-8">
        <h1 className="text-3xl font-semibold tracking-tight">Админка</h1>
        <p className="mt-1 text-muted-foreground">
          Создавайте типы встреч и смотрите, кто записан.
        </p>

        {state === "created" && lastCreated ? (
          <div className="mt-6">
            <Alert tone="success" title={`Тип встречи «${lastCreated.title}» создан`}>
              Он сразу доступен гостям на странице записи.
            </Alert>
          </div>
        ) : null}

        {state === "loading" ? (
          <div className="mt-6 grid gap-4 md:grid-cols-[22rem_1fr]">
            <div className="space-y-4">
              <Skeleton className="h-80" />
              <Skeleton className="h-40" />
            </div>
            <div className="space-y-3">
              <Skeleton className="h-24" />
              <Skeleton className="h-24" />
              <Skeleton className="h-24" />
            </div>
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
          <div className="mt-6 grid items-start gap-4 md:grid-cols-[22rem_1fr]">
            <div className="space-y-4 md:sticky md:top-4">
              <section aria-labelledby="b-new-type" className="rounded-xl border p-4">
                <h2 className="text-lg font-medium" id="b-new-type">
                  Новый тип встречи
                </h2>

                {state === "createError" ? (
                  <div className="mt-3">
                    <Alert title="Проверьте заполнение формы">
                      Сервер отклонил запрос: исправьте отмеченные поля.
                    </Alert>
                  </div>
                ) : null}

                <form
                  className="mt-4 space-y-4"
                  onSubmit={(event) => {
                    event.preventDefault();
                    form.submit(actions.createType);
                  }}
                >
                  <MeetingTypeFields
                    draft={form.draft}
                    idPrefix="b-form"
                    issues={form.issues}
                    onChange={form.update}
                  />
                  <Button className="w-full" type="submit">
                    Создать
                  </Button>
                </form>
              </section>

              <section aria-labelledby="b-types" className="rounded-xl border p-4">
                <h2 className="text-lg font-medium" id="b-types">
                  Типы встреч
                </h2>
                {types.length === 0 ? (
                  <p className="mt-3 rounded-lg bg-secondary/60 p-3 text-sm text-muted-foreground">
                    Пока нет типов встреч.
                  </p>
                ) : (
                  <ul className="mt-3 space-y-2">
                    {types.map((type) => (
                      <li className="flex items-baseline justify-between gap-3" key={type.id}>
                        <span className="text-sm font-medium">{type.title}</span>
                        <span className="shrink-0 text-xs text-muted-foreground">
                          {type.durationMinutes} мин
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>

            <section aria-labelledby="b-bookings">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-medium" id="b-bookings">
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
                <ul className="mt-3 space-y-3">
                  {bookings.map((booking) => {
                    const label = dayLabel(booking.date);

                    return (
                      <li className="flex gap-4 rounded-xl border p-4" key={booking.id}>
                        <div className="w-14 shrink-0 rounded-lg bg-secondary p-2 text-center">
                          <span className="block text-[11px] uppercase text-muted-foreground">
                            {label.weekday}
                          </span>
                          <span className="block text-xl font-semibold leading-tight">
                            {label.day}
                          </span>
                          <span className="block text-[11px] text-muted-foreground">
                            {label.month}
                          </span>
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <p className="font-medium">{booking.typeTitle}</p>
                            <span className="text-sm text-muted-foreground">
                              {booking.start}–{booking.end}
                            </span>
                          </div>
                          <p className="mt-1 text-sm">
                            {booking.guest.name} · {booking.guest.email}
                          </p>
                          {booking.guest.comment ? (
                            <p className="mt-1 text-sm text-muted-foreground">
                              {booking.guest.comment}
                            </p>
                          ) : null}
                          <p className="mt-2 font-mono text-[11px] text-muted-foreground">
                            {booking.id}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </div>
        ) : null}
      </main>
    </div>
  );
}
