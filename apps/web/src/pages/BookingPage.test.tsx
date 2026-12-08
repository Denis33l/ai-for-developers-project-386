import type { DaySlots, Slot } from "@app/api-client";
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { jsonResponse, stubFetch } from "@/test/fetch";
import { makeDaySlots, makeMeetingType, makeSlot } from "@/test/fixtures";
import { renderWithRouter } from "@/test/render";

import { BookingPage } from "./BookingPage";

const SLOTS_PATH = /^\/api\/meeting-types\/[^/]+\/slots$/;
const WINDOW_DATES = [
  "2026-12-07",
  "2026-12-08",
  "2026-12-09",
  "2026-12-10",
  "2026-12-11",
  "2026-12-12",
  "2026-12-13",
  "2026-12-14",
  "2026-12-15",
  "2026-12-16",
  "2026-12-17",
  "2026-12-18",
  "2026-12-19",
  "2026-12-20",
];

function makeWindow(daySlots: Record<string, Slot[]> = {}): DaySlots[] {
  return WINDOW_DATES.map((date) => makeDaySlots(date, daySlots[date] ?? []));
}

function listResponse(items: ReturnType<typeof makeMeetingType>[], total = items.length) {
  return jsonResponse({ items, total });
}

describe("BookingPage", () => {
  it("shows a loading state and then the public meeting types", async () => {
    let resolveResponse: (response: Response) => void = () => {};
    const pending = new Promise<Response>((resolve) => {
      resolveResponse = resolve;
    });
    stubFetch([{ method: "GET", path: "/api/meeting-types", respond: () => pending }]);

    renderWithRouter(<BookingPage />);

    expect(screen.getByText("Загрузка типов встреч…")).toBeInTheDocument();

    resolveResponse(
      listResponse([
        makeMeetingType({
          title: "Консультация",
          description: "Обсуждение проекта",
          durationMinutes: 30,
        }),
      ]),
    );

    expect(await screen.findByText("Консультация")).toBeInTheDocument();
    expect(screen.getByText("Обсуждение проекта")).toBeInTheDocument();
    expect(screen.getByText("30 мин")).toBeInTheDocument();
    expect(screen.queryByText("Загрузка типов встреч…")).not.toBeInTheDocument();
  });

  it("shows an empty state when there are no meeting types", async () => {
    stubFetch([{ method: "GET", path: "/api/meeting-types", respond: () => listResponse([]) }]);

    renderWithRouter(<BookingPage />);

    expect(await screen.findByText("Пока нет типов встреч")).toBeInTheDocument();
  });

  it("shows a network error and retries the request", async () => {
    const user = userEvent.setup();
    let attempts = 0;
    stubFetch([
      {
        method: "GET",
        path: "/api/meeting-types",
        respond: () => {
          attempts += 1;
          return attempts === 1
            ? jsonResponse({ error: { code: "internal_error", message: "Сломалось" } }, 500)
            : listResponse([makeMeetingType({ title: "Консультация" })]);
        },
      },
    ]);

    renderWithRouter(<BookingPage />);

    expect(await screen.findByText("Не удалось загрузить типы встреч")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Повторить" }));

    expect(await screen.findByText("Консультация")).toBeInTheDocument();
    expect(attempts).toBe(2);
  });

  it("loads the next page of meeting types on demand", async () => {
    const user = userEvent.setup();
    const firstPage = Array.from({ length: 10 }, (_unused, index) =>
      makeMeetingType({
        id: `1111111${index}-1111-4111-8111-111111111111`,
        title: `Тип ${index + 1}`,
      }),
    );
    const secondPage = [makeMeetingType({ title: "Тип 11" })];
    const { calls } = stubFetch([
      {
        method: "GET",
        path: "/api/meeting-types",
        respond: (request) => {
          const url = new URL(request.url);
          const offset = Number(url.searchParams.get("offset") ?? "0");
          return offset === 0 ? listResponse(firstPage, 11) : listResponse(secondPage, 11);
        },
      },
    ]);

    renderWithRouter(<BookingPage />);

    expect(await screen.findByText("Тип 10")).toBeInTheDocument();
    expect(screen.queryByText("Тип 11")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Показать ещё" }));

    expect(await screen.findByText("Тип 11")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Показать ещё" })).not.toBeInTheDocument();
    expect(calls.some((call) => call.url.searchParams.get("offset") === "10")).toBe(true);
    expect(calls.every((call) => call.url.searchParams.get("limit") === "10")).toBe(true);
  });

  it("loads the 14-day calendar after selecting a meeting type", async () => {
    const user = userEvent.setup();
    const window = makeWindow({
      "2026-12-07": [makeSlot("2026-12-07T07:15:00.000Z"), makeSlot("2026-12-07T08:00:00.000Z")],
    });
    const { calls } = stubFetch([
      {
        method: "GET",
        path: "/api/meeting-types",
        respond: () => listResponse([makeMeetingType({ title: "Консультация" })]),
      },
      { method: "GET", path: SLOTS_PATH, respond: () => jsonResponse(window) },
    ]);

    renderWithRouter(<BookingPage />);

    await user.click(await screen.findByRole("button", { name: /Консультация/ }));

    const days = await screen.findByRole("list", { name: "Дни записи" });
    const dayButtons = within(days).getAllByRole("button");
    expect(dayButtons).toHaveLength(14);
    expect(calls.some((call) => SLOTS_PATH.test(call.url.pathname))).toBe(true);

    const weekend = within(days).getByRole("button", { name: /^сб, 12 декабря$/ });
    expect(weekend).toBeDisabled();
    expect(weekend).toHaveAttribute("title", "Выходной день");

    const emptyWorkday = within(days).getByRole("button", { name: /^вт, 8 декабря$/ });
    expect(emptyWorkday).toBeDisabled();
    expect(emptyWorkday).toHaveAttribute("title", "Нет свободных слотов");

    const monday = within(days).getByRole("button", { name: /^пн, 7 декабря$/ });
    expect(monday).toBeEnabled();
    await user.click(monday);

    expect(monday).toHaveAttribute("aria-pressed", "true");
    const slots = screen.getByRole("list", { name: "Свободные слоты" });
    expect(
      within(slots)
        .getAllByRole("button")
        .map((slot) => slot.textContent),
    ).toEqual(["10:15", "11:00"]);
  });

  it("shows a skeleton while the slots are loading", async () => {
    const user = userEvent.setup();
    let resolveSlots: (response: Response) => void = () => {};
    const pending = new Promise<Response>((resolve) => {
      resolveSlots = resolve;
    });
    stubFetch([
      {
        method: "GET",
        path: "/api/meeting-types",
        respond: () => listResponse([makeMeetingType({ title: "Консультация" })]),
      },
      { method: "GET", path: SLOTS_PATH, respond: () => pending },
    ]);

    renderWithRouter(<BookingPage />);

    await user.click(await screen.findByRole("button", { name: /Консультация/ }));

    expect(screen.getByText("Загрузка слотов…")).toBeInTheDocument();

    resolveSlots(
      jsonResponse(makeWindow({ "2026-12-07": [makeSlot("2026-12-07T07:15:00.000Z")] })),
    );

    expect(await screen.findByRole("list", { name: "Дни записи" })).toBeInTheDocument();
    expect(screen.queryByText("Загрузка слотов…")).not.toBeInTheDocument();
  });

  it("shows an empty state when the whole window has no slots", async () => {
    const user = userEvent.setup();
    stubFetch([
      {
        method: "GET",
        path: "/api/meeting-types",
        respond: () => listResponse([makeMeetingType({ title: "Консультация" })]),
      },
      { method: "GET", path: SLOTS_PATH, respond: () => jsonResponse(makeWindow()) },
    ]);

    renderWithRouter(<BookingPage />);

    await user.click(await screen.findByRole("button", { name: /Консультация/ }));

    expect(
      await screen.findByText("На ближайшие 14 дней свободных слотов нет"),
    ).toBeInTheDocument();
  });

  it("shows a slots error and retries the request", async () => {
    const user = userEvent.setup();
    let attempts = 0;
    stubFetch([
      {
        method: "GET",
        path: "/api/meeting-types",
        respond: () => listResponse([makeMeetingType({ title: "Консультация" })]),
      },
      {
        method: "GET",
        path: SLOTS_PATH,
        respond: () => {
          attempts += 1;
          return attempts === 1
            ? jsonResponse({ error: { code: "not_found", message: "Сломалось" } }, 500)
            : jsonResponse(makeWindow({ "2026-12-07": [makeSlot("2026-12-07T07:15:00.000Z")] }));
        },
      },
    ]);

    renderWithRouter(<BookingPage />);

    await user.click(await screen.findByRole("button", { name: /Консультация/ }));

    expect(await screen.findByText("Не удалось загрузить слоты")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Повторить" }));

    expect(await screen.findByRole("list", { name: "Дни записи" })).toBeInTheDocument();
    expect(attempts).toBe(2);
  });
});
