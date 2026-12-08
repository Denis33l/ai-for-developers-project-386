import { useSearchParams } from "react-router";

import { AdminPrototype } from "@/pages/admin-prototype/AdminPrototype";
import { PageStub } from "@/pages/PageStub";

export function AdminPage() {
  const [params] = useSearchParams();
  const variant = params.get("variant");

  if (import.meta.env.DEV && variant) {
    return <AdminPrototype variant={variant} />;
  }

  return (
    <PageStub description="Управление типами встреч появится на следующем этапе." title="Админка" />
  );
}
