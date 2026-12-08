type SuccessBannerProps = {
  message: string;
};

export function SuccessBanner({ message }: SuccessBannerProps) {
  return (
    <p
      aria-live="polite"
      className="rounded-lg border border-emerald-300 bg-emerald-50 p-3 text-sm font-medium text-emerald-900"
      role="status"
    >
      {message}
    </p>
  );
}
