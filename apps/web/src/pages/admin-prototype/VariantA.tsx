// ПРОТОТИП: вариант A — секции друг под другом. Удаляется после выбора.

import { Button } from "@/components/ui/button";

import { dayLabel, serverIssues as serverIssueList, type AdminVariantProps } from "./fixtures";
import { MeetingTypeFields, useMeetingTypeForm } from "./form";
import { Alert, PrototypeHeader, Skeleton } from "./primitives";

export function VariantA({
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
          <div className="mt-6 space-y-4">
            <div className="grid gap-4 lg:grid-cols-2">
              <Skeleton className="h-72" />
              <Skeleton className="h-72" />
            </div>
            <Skeleton className="h-48" />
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
          <>
            <div className="mt-6 grid gap-4 lg:grid-cols-2">
              <section aria-labelledby="a-new-type" className="rounded-xl border p-4">
                <h2 className="text-lg font-medium" id="a-new-type">
                  Новый тип встречи
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Название, описание и длительность — как на странице записи.
                </p>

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
                    idPrefix="a-form"
                    issues={form.issues}
                    onChange={form.update}
                  />
                  <Button type="submit">Создать тип встречи</Button>
                </form>
              </section>

              <section aria-labelledby="a-types" className="rounded-xl border p-4">
                <h2 className="text-lg font-medium" id="a-types">
                  Типы встреч
                </h2>
                {types.length === 0 ? (
                  <p className="mt-3 rounded-lg bg-secondary/60 p-3 text-sm text-muted-foreground">
                    Пока нет типов встреч.
                  </p>
                ) : (
                  <ul className="mt-3 space-y-2">
                    {types.map((type) => (
                      <li
                        className="flex items-start justify-between gap-4 rounded-lg border p-3"
                        key={type.id}
                      >
                        <div>
                          <p className="font-medium">{type.title}</p>
                          {type.description ? (
                            <p className="mt-0.5 text-xs text-muted-foreground">
                              {type.description}
                            </p>
                          ) : null}
                        </div>
                        <span className="shrink-0 text-sm text-muted-foreground">
                          {type.durationMinutes} мин
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>

            <section aria-labelledby="a-bookings" className="mt-4 rounded-xl border p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-medium" id="a-bookings">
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
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b text-left text-xs uppercase tracking-wide text-muted-foreground">
                        <th className="py-2 pr-4 font-medium">Когда</th>
                        <th className="py-2 pr-4 font-medium">Тип</th>
                        <th className="py-2 pr-4 font-medium">Гость</th>
                        <th className="py-2 font-medium">ID</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bookings.map((booking) => {
                        const label = dayLabel(booking.date);

                        return (
                          <tr className="border-b align-top last:border-0" key={booking.id}>
                            <td className="whitespace-nowrap py-3 pr-4">
                              {label.weekday}, {label.day} {label.month}
                              <span className="block text-muted-foreground">
                                {booking.start}–{booking.end}
                              </span>
                            </td>
                            <td className="py-3 pr-4">{booking.typeTitle}</td>
                            <td className="py-3 pr-4">
                              <span className="font-medium">{booking.guest.name}</span>
                              <span className="block text-muted-foreground">
                                {booking.guest.email}
                              </span>
                              {booking.guest.comment ? (
                                <span className="block text-xs text-muted-foreground">
                                  {booking.guest.comment}
                                </span>
                              ) : null}
                            </td>
                            <td className="py-3 font-mono text-xs text-muted-foreground">
                              {booking.id}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        ) : null}
      </main>
    </div>
  );
}
