// ПРОТОТИП: контейнер Admin Page с выбором варианта и состояния.

import { useMemo, useState } from "react";

import { PrototypeControls } from "./controls";
import {
  buildBookings,
  createdType,
  meetingTypes,
  type AdminActions,
  type AdminState,
  type AdminVariantProps,
  type MeetingTypeFixture,
} from "./fixtures";
import { VariantA } from "./VariantA";
import { VariantB } from "./VariantB";
import { VariantC } from "./VariantC";

export function AdminPrototype({ variant }: { variant: string }) {
  const initialBookings = useMemo(() => buildBookings(), []);
  const [state, setState] = useState<AdminState>("ready");
  const [types, setTypes] = useState<MeetingTypeFixture[]>(meetingTypes);
  const [lastCreated, setLastCreated] = useState<MeetingTypeFixture | null>(null);
  const [refreshedAt, setRefreshedAt] = useState<string | null>(null);

  function applyState(next: AdminState) {
    setState(next);
    setLastCreated(next === "created" ? createdType : null);
    setTypes(
      next === "emptyTypes"
        ? []
        : next === "created"
          ? [...meetingTypes, createdType]
          : meetingTypes,
    );
    setRefreshedAt(null);
  }

  const actions: AdminActions = {
    createType: (draft) => {
      const created: MeetingTypeFixture = {
        id: `mt-${types.length + 1}`,
        title: draft.title,
        description: draft.description || undefined,
        durationMinutes: draft.durationMinutes,
      };

      setTypes((current) => [...current, created]);
      setLastCreated(created);
      setState("created");
    },
    reset: () => applyState("ready"),
    retry: () => applyState("ready"),
    refresh: () =>
      setRefreshedAt(
        new Intl.DateTimeFormat("ru-RU", {
          hour: "2-digit",
          minute: "2-digit",
          timeZone: "Europe/Moscow",
        }).format(new Date()),
      ),
  };

  const props: AdminVariantProps = {
    state,
    types,
    bookings: state === "emptyBookings" ? [] : initialBookings,
    lastCreated,
    refreshedAt,
    actions,
  };

  const key = variant.toUpperCase();
  const active = key === "A" || key === "B" || key === "C" ? key : "A";

  return (
    <>
      {active === "A" ? <VariantA key={state} {...props} /> : null}
      {active === "B" ? <VariantB key={state} {...props} /> : null}
      {active === "C" ? <VariantC key={state} {...props} /> : null}
      <PrototypeControls current={active} onStateChange={applyState} state={state} />
    </>
  );
}
