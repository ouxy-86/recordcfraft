import type { Metadata } from "next";
import { getNote } from "@/lib/mock-data";
import { NoteView } from "@/components/note/note-view";
import { ProcessingView } from "@/components/note/processing-view";
import { NoteNotFound } from "@/components/note/note-not-found";

export const metadata: Metadata = { title: "recordcfraft" };

export default async function NotePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const note = getNote(id);

  if (!note) {
    return <NoteNotFound />;
  }

  if (note.status !== "completed") {
    return <ProcessingView note={note} />;
  }

  return <NoteView note={note} />;
}
