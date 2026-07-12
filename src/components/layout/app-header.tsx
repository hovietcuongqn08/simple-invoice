import Link from "next/link";
import { getSession } from "@/lib/session";
import { LogoutButton } from "@/components/layout/logout-button";

export async function AppHeader() {
  const session = await getSession();

  return (
    <header className="border-b bg-background">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/invoices" className="text-lg font-semibold">
          SimpleInvoice
        </Link>
        <div className="flex items-center gap-3">
          {session?.userName && (
            <span className="text-sm text-muted-foreground">{session.userName}</span>
          )}
          <LogoutButton />
        </div>
      </div>
    </header>
  );
}
