import { apiHealth } from "@app/api-client";
import { useQuery } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";

export default function App() {
  const healthQuery = useQuery({
    queryKey: ["health"],
    queryFn: async () => {
      const { data, error } = await apiHealth();
      if (error) {
        throw error;
      }
      return data;
    },
  });

  const apiStatus = healthQuery.isPending
    ? "проверяем..."
    : healthQuery.isError
      ? "недоступен"
      : healthQuery.data?.status;

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6 py-12">
      <section className="w-full max-w-xl space-y-6 rounded-xl border p-8 shadow-sm">
        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground">Каркас приложения</p>
          <h1 className="text-3xl font-semibold tracking-tight">Запись на звонок</h1>
          <p className="text-muted-foreground">
            Владелец публикует доступное время, гость выбирает слот и записывается на встречу.
          </p>
        </div>

        <div className="rounded-lg bg-secondary px-4 py-3 text-sm">
          API: <span className="font-medium">{apiStatus}</span>
        </div>

        <Button>Скоро здесь появится запись</Button>
      </section>
    </main>
  );
}
