import { cookies } from "next/headers";
import { AppShell } from "@/components/app-shell";
import { notes } from "@/lib/mock-data";
import { DEMO_COOKIE, DEMO_NAME_COOKIE, readCookie } from "@/lib/demo-auth";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const store = await cookies();
  const email = readCookie(store.get(DEMO_COOKIE)?.value) ?? "andi@studio.id";
  const name = readCookie(store.get(DEMO_NAME_COOKIE)?.value) ?? "Pengguna";

  const sidebarNotes = notes.map((n) => ({
    id: n.id,
    title: n.title,
    created_at: n.created_at,
    duration_seconds: n.duration_seconds,
    status: n.status,
  }));

  return (
    <AppShell notes={sidebarNotes} email={email} name={name}>
      {children}
    </AppShell>
  );
}
