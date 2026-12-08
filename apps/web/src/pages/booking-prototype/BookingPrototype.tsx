// ПРОТОТИП: контейнер Booking Page с выбором варианта и состояния. Удаляется после выбора.

import { useMemo, useState } from "react";

import { PrototypeControls } from "./controls";
import {
  bookingFrom,
  buildDays,
  findType,
  meetingTypes,
  sampleGuest,
  sampleSelection,
  type BookingActions,
  type BookingFixture,
  type GuestFixture,
  type PrototypeState,
  type Selection,
  type VariantProps,
} from "./fixtures";
import { VariantA } from "./VariantA";
import { VariantB } from "./VariantB";
import { VariantC } from "./VariantC";

const emptyGuest: GuestFixture = { name: "", email: "", comment: "" };
const emptySelection: Selection = { typeId: null, date: null, start: null };

export function BookingPrototype({ variant }: { variant: string }) {
  const initialDays = useMemo(() => buildDays(), []);
  const [state, setState] = useState<PrototypeState>("ready");
  const [selection, setSelection] = useState<Selection>(emptySelection);
  const [guest, setGuest] = useState<GuestFixture>(emptyGuest);
  const [booking, setBooking] = useState<BookingFixture | null>(null);

  const days = useMemo(() => {
    if (state !== "conflict" || !selection.date || !selection.start) {
      return initialDays;
    }

    return initialDays.map((day) =>
      day.date === selection.date
        ? { ...day, slots: day.slots.filter((start) => start !== selection.start) }
        : day,
    );
  }, [initialDays, state, selection.date, selection.start]);

  function applyState(next: PrototypeState) {
    setState(next);
    setBooking(null);

    if (next === "conflict") {
      const sample = sampleSelection(initialDays);
      setSelection(sample);
      setGuest(sampleGuest);
      return;
    }

    if (next === "success") {
      const sample = sampleSelection(initialDays);
      setSelection(sample);
      setGuest(sampleGuest);
      setBooking(bookingFrom(sample, sampleGuest));
      return;
    }

    setSelection(emptySelection);
    setGuest(emptyGuest);
  }

  const actions: BookingActions = {
    selectType: (id) => {
      setState((current) => (current === "conflict" ? "ready" : current));
      setSelection({ typeId: id, date: null, start: null });
    },
    selectDate: (date) => {
      setState((current) => (current === "conflict" ? "ready" : current));
      setSelection((current) => ({ ...current, date, start: null }));
    },
    selectStart: (start) => {
      setState((current) => (current === "conflict" ? "ready" : current));
      setSelection((current) => ({ ...current, start }));
    },
    changeGuest: (field, value) => setGuest((current) => ({ ...current, [field]: value })),
    submit: () => {
      if (state === "conflict") {
        return;
      }

      const nextBooking = bookingFrom(selection, guest);
      const type = findType(selection.typeId);

      if (!nextBooking || !type) {
        return;
      }

      setBooking(nextBooking);
      setState("success");
    },
    reset: () => applyState("ready"),
    retry: () => {
      setBooking(null);
      setState("ready");
      setSelection((current) => ({ ...current, start: null }));
    },
  };

  const props: VariantProps = {
    state,
    days,
    meetingTypes,
    selection,
    guest,
    booking,
    actions,
  };

  const key = variant.toUpperCase();
  const active = key === "A" || key === "B" || key === "C" ? key : "A";

  return (
    <>
      {active === "A" ? <VariantA {...props} /> : null}
      {active === "B" ? <VariantB {...props} /> : null}
      {active === "C" ? <VariantC {...props} /> : null}
      <PrototypeControls current={active} onStateChange={applyState} state={state} />
    </>
  );
}
