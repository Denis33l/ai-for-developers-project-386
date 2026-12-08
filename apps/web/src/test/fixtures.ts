import type { DaySlots, MeetingType, Slot } from "@app/api-client";

export function makeMeetingType(overrides: Partial<MeetingType> = {}): MeetingType {
  return {
    id: "11111111-1111-4111-8111-111111111111",
    title: "Консультация",
    durationMinutes: 30,
    ...overrides,
  };
}

export function makeSlot(dateStart: string, durationMinutes = 30): Slot {
  return {
    dateStart,
    dateEnd: new Date(new Date(dateStart).getTime() + durationMinutes * 60_000).toISOString(),
  };
}

export function makeDaySlots(date: string, slots: Slot[] = []): DaySlots {
  return { date, slots };
}
