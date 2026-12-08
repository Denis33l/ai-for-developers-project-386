// ПРОТОТИП: черновые данные и типы для Booking Page. Удаляется после выбора варианта.

export type MeetingTypeFixture = {
  id: string;
  title: string;
  description: string;
  durationMinutes: number;
};

export type DayFixture = {
  date: string;
  /** Время старта в формате HH:MM (Europe/Moscow). */
  slots: string[];
};

export type GuestFixture = {
  name: string;
  email: string;
  comment: string;
};

export type BookingFixture = {
  id: string;
  typeTitle: string;
  durationMinutes: number;
  date: string;
  start: string;
  end: string;
  guest: GuestFixture;
};

export type PrototypeState =
  | "ready"
  | "loading"
  | "error"
  | "emptyTypes"
  | "emptySlots"
  | "conflict"
  | "success";

export type Selection = {
  typeId: string | null;
  date: string | null;
  start: string | null;
};

export type BookingActions = {
  selectType: (id: string) => void;
  selectDate: (date: string) => void;
  selectStart: (start: string) => void;
  changeGuest: (field: keyof GuestFixture, value: string) => void;
  submit: () => void;
  reset: () => void;
  retry: () => void;
};

export type VariantProps = {
  state: PrototypeState;
  days: DayFixture[];
  meetingTypes: MeetingTypeFixture[];
  selection: Selection;
  guest: GuestFixture;
  booking: BookingFixture | null;
  actions: BookingActions;
};

export const prototypeStates: { value: PrototypeState; label: string }[] = [
  { value: "ready", label: "Готово" },
  { value: "loading", label: "Загрузка" },
  { value: "error", label: "Ошибка сети" },
  { value: "emptyTypes", label: "Нет типов встреч" },
  { value: "emptySlots", label: "Нет слотов" },
  { value: "conflict", label: "Конфликт 409" },
  { value: "success", label: "Успех" },
];

export const meetingTypes: MeetingTypeFixture[] = [
  {
    id: "consultation",
    title: "Консультация",
    description: "Разберём задачу и наметим план действий.",
    durationMinutes: 30,
  },
  {
    id: "code-review",
    title: "Ревью кода",
    description: "Посмотрим код и предложим улучшения.",
    durationMinutes: 60,
  },
  {
    id: "intro",
    title: "Знакомство",
    description: "Короткий звонок, чтобы понять, чем помочь.",
    durationMinutes: 15,
  },
];

const START_TIMES = [
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:30",
  "12:00",
  "14:00",
  "14:30",
  "15:00",
  "16:00",
  "16:30",
];

export function moscowToday(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Moscow",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function addDays(date: string, days: number): string {
  const next = new Date(`${date}T12:00:00Z`);
  next.setUTCDate(next.getUTCDate() + days);
  return next.toISOString().slice(0, 10);
}

export function buildDays(): DayFixture[] {
  const today = moscowToday();

  return Array.from({ length: 14 }, (_, index) => {
    const date = addDays(today, index);
    const dayOfWeek = new Date(`${date}T12:00:00Z`).getUTCDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

    if (isWeekend || index === 2) {
      return { date, slots: [] };
    }

    const slots = START_TIMES.filter((_, slotIndex) => (slotIndex + index) % 6 !== 0);
    return { date, slots };
  });
}

export function dayLabel(date: string): { weekday: string; day: string; month: string } {
  const day = new Date(`${date}T12:00:00Z`);
  const weekday = new Intl.DateTimeFormat("ru-RU", { weekday: "short", timeZone: "UTC" }).format(
    day,
  );
  const dayNumber = new Intl.DateTimeFormat("ru-RU", { day: "numeric", timeZone: "UTC" }).format(
    day,
  );
  const month = new Intl.DateTimeFormat("ru-RU", { month: "short", timeZone: "UTC" }).format(day);

  return { weekday, day: dayNumber, month };
}

export function addMinutes(time: string, minutes: number): string {
  const parts = time.split(":").map(Number);
  const total = (parts[0] ?? 0) * 60 + (parts[1] ?? 0) + minutes;
  const hours = Math.floor(total / 60) % 24;
  const mins = total % 60;

  return `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`;
}

export function slotRange(start: string, durationMinutes: number): string {
  return `${start}–${addMinutes(start, durationMinutes)}`;
}

export function fitsWorkday(start: string, durationMinutes: number): boolean {
  return addMinutes(start, durationMinutes) <= "17:00";
}

export function freeSlots(day: DayFixture, type: MeetingTypeFixture): string[] {
  return day.slots.filter((start) => fitsWorkday(start, type.durationMinutes));
}

export function findType(id: string | null): MeetingTypeFixture | null {
  return meetingTypes.find((type) => type.id === id) ?? null;
}

export function sampleSelection(days: DayFixture[]): Selection {
  const day = days.find((item) => item.slots.length > 0) ?? days[0];
  const type = meetingTypes[0];
  const start = day?.slots[0] ?? null;

  return { typeId: type?.id ?? null, date: day?.date ?? null, start };
}

export const sampleGuest: GuestFixture = {
  name: "Анна Петрова",
  email: "anna@example.com",
  comment: "Хочу обсудить проект.",
};

export function bookingFrom(
  selection: Selection,
  guest: GuestFixture,
  id = "booking-1",
): BookingFixture | null {
  const type = findType(selection.typeId);

  if (!type || !selection.date || !selection.start) {
    return null;
  }

  return {
    id,
    typeTitle: type.title,
    durationMinutes: type.durationMinutes,
    date: selection.date,
    start: selection.start,
    end: addMinutes(selection.start, type.durationMinutes),
    guest,
  };
}
