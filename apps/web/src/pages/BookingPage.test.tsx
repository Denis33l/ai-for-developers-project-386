import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { jsonResponse, stubFetch } from "@/test/fetch";
import { makeMeetingType } from "@/test/fixtures";
import { renderWithRouter } from "@/test/render";

import { BookingPage } from "./BookingPage";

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
});
