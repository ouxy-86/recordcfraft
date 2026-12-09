import type { Metadata } from "next";
import { cookies } from "next/headers";
import { UploadView } from "@/components/upload/upload-view";
import { DEMO_NAME_COOKIE, readCookie } from "@/lib/demo-auth";

export const metadata: Metadata = { title: "Unggah rekaman — recordcfraft" };

export default async function DashboardPage() {
  const store = await cookies();
  const name = readCookie(store.get(DEMO_NAME_COOKIE)?.value) ?? "Pengguna";

  return <UploadView name={name} />;
}
