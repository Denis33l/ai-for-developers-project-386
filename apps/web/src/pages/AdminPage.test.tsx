import type { CreateMeetingTypeRequest, MeetingType } from "@app/api-client";
import { fireEvent, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { jsonResponse, stubFetch } from "@/test/fetch";
import { makeMeetingType } from "@/test/fixtures";
import { renderWithRouter } from "@/test/render";

import { AdminPage } from "./AdminPage";

const DURATIONS = Array.from({ length: 16 }, (_unused, index) => 15 + index * 15);

function listResponse(items: MeetingType[], total = items.length) {
  return jsonResponse({ items, total });
}

function stubMeetingTypes(items: MeetingType[]) {
  return stubFetch([
    { method: "GET", path: "/api/meeting-types", respond: () => listResponse(items) },
  ]);
}

describe("AdminPage", () => {
  it("shows the creation form with every allowed duration and the types list", async () => {
    let resolveResponse: (response: Response) => void = () => {};
    const pending = new Promise<Response>((resolve) => {
      resolveResponse = resolve;
    });
    stubFetch([{ method: "GET", path: "/api/meeting-types", respond: () => pending }]);

    renderWithRouter(<AdminPage />);

    expect(screen.getByRole("heading", { level: 1, name: "Админка" })).toBeInTheDocument();
    expect(screen.getByLabelText("Название")).toBeInTheDocument();
    expect(screen.getByLabelText("Описание")).toBeInTheDocument();

    const duration = screen.getByLabelText("Длительность") as HTMLSelectElement;
    expect(duration).toHaveValue("30");
    expect(Array.from(duration.options).map((option) => Number(option.value))).toEqual(DURATIONS);

    expect(screen.getByText("Загрузка типов встреч…")).toBeInTheDocument();

    resolveResponse(listResponse([makeMeetingType({ title: "Консультация" })]));

    const list = await screen.findByRole("list", { name: "Типы встреч" });
    expect(within(list).getByText("Консультация")).toBeInTheDocument();
  });

  it("creates a meeting type, clears the form and refreshes the list", async () => {
    const user = userEvent.setup();
    const createdTypes: MeetingType[] = [];
    const postedBodies: CreateMeetingTypeRequest[] = [];
    stubFetch([
      { method: "GET", path: "/api/meeting-types", respond: () => listResponse(createdTypes) },
      {
        method: "POST",
        path: "/api/meeting-types",
        respond: async (request) => {
          const body = (await request.json()) as CreateMeetingTypeRequest;
          postedBodies.push(body);
          const created = makeMeetingType({ ...body, id: "22222222-2222-4222-8222-222222222222" });
          createdTypes.push(created);
          return jsonResponse(created, 201);
        },
      },
    ]);

    renderWithRouter(<AdminPage />);

    const title = screen.getByLabelText("Название");
    const description = screen.getByLabelText("Описание");
    const duration = screen.getByLabelText("Длительность");

    await user.type(title, "  Консультация  ");
    await user.type(description, "   ");
    await user.selectOptions(duration, "45");
    await user.click(screen.getByRole("button", { name: "Создать тип встречи" }));

    expect(await screen.findByText("Тип встречи «Консультация» создан")).toBeInTheDocument();
    expect(title).toHaveValue("");
    expect(description).toHaveValue("");
    expect(duration).toHaveValue("30");
    expect(postedBodies).toEqual([{ title: "Консультация", durationMinutes: 45 }]);

    const list = await screen.findByRole("list", { name: "Типы встреч" });
    expect(await within(list).findByText("Консультация")).toBeInTheDocument();
  });

  it("validates the title and description before sending", async () => {
    const user = userEvent.setup();
    const { calls } = stubMeetingTypes([]);

    renderWithRouter(<AdminPage />);

    await user.click(screen.getByRole("button", { name: "Создать тип встречи" }));
    expect(screen.getByText("Укажите название от 1 до 100 символов")).toBeInTheDocument();
    expect(calls.filter((call) => call.method === "POST")).toHaveLength(0);

    await user.type(screen.getByLabelText("Название"), "Консультация");
    fireEvent.change(screen.getByLabelText("Описание"), { target: { value: "a".repeat(501) } });
    await user.click(screen.getByRole("button", { name: "Создать тип встречи" }));

    expect(screen.getByText("Описание не должно превышать 500 символов")).toBeInTheDocument();
    expect(calls.filter((call) => call.method === "POST")).toHaveLength(0);
  });

  it("maps a server validation error to the form fields", async () => {
    const user = userEvent.setup();
    stubFetch([
      { method: "GET", path: "/api/meeting-types", respond: () => listResponse([]) },
      {
        method: "POST",
        path: "/api/meeting-types",
        respond: () =>
          jsonResponse(
            {
              error: {
                code: "validation_error",
                message: "Проверьте заполнение формы",
                details: [
                  { field: "title", message: "Название не подошло" },
                  { field: "durationMinutes", message: "Длительность не подошла" },
                ],
              },
            },
            400,
          ),
      },
    ]);

    renderWithRouter(<AdminPage />);

    await user.type(screen.getByLabelText("Название"), "Консультация");
    await user.click(screen.getByRole("button", { name: "Создать тип встречи" }));

    expect(await screen.findByText("Проверьте заполнение формы")).toBeInTheDocument();
    expect(screen.getByText("Название не подошло")).toBeInTheDocument();
    expect(screen.getByText("Длительность не подошла")).toBeInTheDocument();
  });

  it("loads the next page of meeting types on demand", async () => {
    const user = userEvent.setup();
    const firstPage = Array.from({ length: 10 }, (_unused, index) =>
      makeMeetingType({
        id: `3333333${index}-3333-4333-8333-333333333333`,
        title: `Тип ${index + 1}`,
      }),
    );
    const secondPage = [makeMeetingType({ title: "Тип 11" }), makeMeetingType({ title: "Тип 12" })];
    stubFetch([
      {
        method: "GET",
        path: "/api/meeting-types",
        respond: (request) => {
          const offset = Number(new URL(request.url).searchParams.get("offset") ?? "0");
          return offset === 0 ? listResponse(firstPage, 12) : listResponse(secondPage, 12);
        },
      },
    ]);

    renderWithRouter(<AdminPage />);

    expect(await screen.findByText("Тип 10")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Показать ещё" }));

    expect(await screen.findByText("Тип 12")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Показать ещё" })).not.toBeInTheDocument();
  });

  it("shows empty, loading and error states for the types list", async () => {
    const user = userEvent.setup();
    let attempts = 0;
    stubFetch([
      {
        method: "GET",
        path: "/api/meeting-types",
        respond: () => {
          attempts += 1;
          if (attempts === 1) {
            return jsonResponse({ error: { code: "internal_error", message: "Сломалось" } }, 500);
          }

          return listResponse([]);
        },
      },
    ]);

    renderWithRouter(<AdminPage />);

    expect(await screen.findByText("Не удалось загрузить типы встреч")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Повторить" }));

    expect(await screen.findByText("Пока нет типов встреч")).toBeInTheDocument();
  });

  it("reports a network failure when creating a meeting type", async () => {
    const user = userEvent.setup();
    stubFetch([
      { method: "GET", path: "/api/meeting-types", respond: () => listResponse([]) },
      {
        method: "POST",
        path: "/api/meeting-types",
        respond: () => Promise.reject(new TypeError("Failed to fetch")),
      },
    ]);

    renderWithRouter(<AdminPage />);

    await user.type(screen.getByLabelText("Название"), "Консультация");
    await user.click(screen.getByRole("button", { name: "Создать тип встречи" }));

    expect(
      await screen.findByText("Не удалось создать тип встречи. Попробуйте ещё раз."),
    ).toBeInTheDocument();
  });
});
