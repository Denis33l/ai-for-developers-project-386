// ПРОТОТИП: плавающие переключатели варианта и состояния. Удаляется после выбора.

import { useEffect } from "react";
import { useSearchParams } from "react-router";

import { prototypeStates, type PrototypeState } from "./fixtures";

const variants = [
  { key: "A", name: "Пошаговый" },
  { key: "B", name: "Панель" },
  { key: "C", name: "Лента" },
];

export function PrototypeControls({
  current,
  state,
  onStateChange,
}: {
  current: string;
  state: PrototypeState;
  onStateChange: (state: PrototypeState) => void;
}) {
  const [params, setParams] = useSearchParams();
  const index = Math.max(
    0,
    variants.findIndex((variant) => variant.key === current),
  );
  const active = variants[index] ?? variants[0];

  function go(delta: number) {
    const next = variants[(index + delta + variants.length) % variants.length];

    if (!next) {
      return;
    }

    const nextParams = new URLSearchParams(params);
    nextParams.set("variant", next.key);
    setParams(nextParams, { replace: true });
  }

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") {
        return;
      }

      const target = event.target as HTMLElement | null;

      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      event.preventDefault();
      go(event.key === "ArrowLeft" ? -1 : 1);
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  });

  return (
    <>
      <div className="fixed inset-x-0 bottom-4 z-50 flex justify-center px-4">
        <div className="flex items-center gap-2 rounded-full border bg-background px-2 py-1 shadow-lg">
          <button
            aria-label="Предыдущий вариант"
            className="grid size-8 place-items-center rounded-full hover:bg-secondary"
            onClick={() => go(-1)}
            type="button"
          >
            ←
          </button>
          <span className="min-w-44 text-center text-sm font-medium">
            Вариант {active?.key}: {active?.name}
          </span>
          <button
            aria-label="Следующий вариант"
            className="grid size-8 place-items-center rounded-full hover:bg-secondary"
            onClick={() => go(1)}
            type="button"
          >
            →
          </button>
        </div>
      </div>

      <div className="fixed right-4 top-4 z-50 rounded-lg border bg-background/95 p-2 shadow-lg">
        <label className="block text-xs font-medium text-muted-foreground" htmlFor="proto-state">
          Состояние (прототип)
        </label>
        <select
          className="mt-1 h-8 w-44 rounded-md border bg-background px-2 text-sm"
          id="proto-state"
          onChange={(event) => onStateChange(event.target.value as PrototypeState)}
          value={state}
        >
          {prototypeStates.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </div>
    </>
  );
}
