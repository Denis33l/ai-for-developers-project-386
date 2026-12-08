import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { jsonResponse, stubFetch } from "@/test/fetch";
import { makeMeetingType } from "@/test/fixtures";
import { renderWithRouter } from "@/test/render";

import App from "./App";

function stubMeetingTypes() {
  return stubFetch([
    {
      method: "GET",
      path: "/api/meeting-types",
      respond: () =>
        jsonResponse({
          items: [makeMeetingType({ title: "Консультация" })],
          total: 1,
        }),
    },
  ]);
}

describe("App routing", () => {
  it("opens the booking page when a guest taps the call to action", async () => {
    const user = userEvent.setup();
    stubMeetingTypes();
    renderWithRouter(<App />);

    await user.click(screen.getByRole("link", { name: "Записаться" }));

    expect(screen.getByRole("heading", { level: 1, name: "Запись" })).toBeInTheDocument();
    expect(await screen.findByText("Консультация")).toBeInTheDocument();
  });

  it("opens the admin page when an administrator taps the login link", async () => {
    const user = userEvent.setup();
    stubMeetingTypes();
    renderWithRouter(<App />);

    await user.click(screen.getByRole("link", { name: "Вход для администратора" }));

    expect(screen.getByRole("heading", { level: 1, name: "Админка" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Создать тип встречи" })).toBeInTheDocument();
  });

  it.each(["/book", "/admin"])("returns to the home page from %s", async (path) => {
    const user = userEvent.setup();
    stubMeetingTypes();
    renderWithRouter(<App />, path);

    await user.click(screen.getByRole("link", { name: "На главную" }));

    expect(screen.getByRole("heading", { level: 1, name: "Запись на звонок" })).toBeInTheDocument();
  });
});
