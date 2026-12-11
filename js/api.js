/* ---------------------------------------------------------------
   Data layer for the vanilla demo.
   Mirrors lib/mock-data.ts from the original project and keeps
   notes in localStorage so the UI can work without a backend.
   Supabase / OpenAI work is not migrated yet — see README.
   --------------------------------------------------------------- */

const NOTES_KEY = "rc-notes-v1";
const SESSION_KEY = "rc-session";

const HOUR = 3600_000;
const now = Date.now();

const summaryMain = {
  overview:
    "Tim produk membahas status rilis Q4 dan memutuskan untuk menunda peluncuran dua minggu agar tim QA punya waktu menguji alur onboarding baru. Diskusi berfokus pada tiga hal: kualitas rekaman mingguan, pergeseran prioritas ke stabilitas, dan anggaran lisensi tools. Semua pihak sepakat bahwa rilis 20 Desember lebih realistis dan tidak menambah risiko regresi.",
  key_points: [
    "Kualitas audio pada rekaman mingguan sering terpotong di 10 menit pertama, membuat transkrip tidak lengkap.",
    "Prioritas Q4 bergeser dari fitur baru ke stabilitas dan perbaikan bug yang dilaporkan pengguna enterprise.",
    "Anggaran lisensi tools analitik naik 18% tahun depan dan perlu persetujuan finance sebelum Desember.",
    "Alur onboarding baru sudah melewati dua putaran usability test dengan 8 peserta.",
  ],
  decisions: [
    "Rilis dipindah ke 20 Desember 2026.",
    "Design freeze dilakukan Jumat, 12 Desember.",
    "Anggaran lisensi tools naik maksimal 12%, sisanya dicari alternatif open source.",
  ],
};

const summaryShort = {
  overview:
    "Rapat mingguan singkat antara desain dan engineering. Fokus pada review komponen sidebar dan penyesuaian token warna. Tidak ada keputusan besar; tim sepakat melanjutkan implementasi dengan dua catatan perbaikan.",
  key_points: [
    "Komponen sidebar sudah sesuai dengan design system dan siap dipakai.",
    "Kontras teks metadata perlu dinaikkan dari 3.8:1 ke 4.5:1.",
  ],
  decisions: [],
};

const mindMapMain = {
  root: {
    id: "root",
    label: "Rilis Q4",
    children: [
      {
        id: "n1",
        label: "Kualitas rekaman",
        children: [
          { id: "n1-1", label: "Audio terpotong 10 menit pertama", children: [] },
          { id: "n1-2", label: "Perlu uji ulang di perangkat mobile", children: [] },
        ],
      },
      {
        id: "n2",
        label: "Timeline",
        children: [
          { id: "n2-1", label: "Rilis 20 Desember", children: [] },
          {
            id: "n2-2",
            label: "Design freeze",
            children: [{ id: "n2-2-1", label: "Jumat, 12 Desember", children: [] }],
          },
        ],
      },
      {
        id: "n3",
        label: "Anggaran",
        children: [
          { id: "n3-1", label: "Lisensi tools naik 18%", children: [] },
          { id: "n3-2", label: "Cari alternatif open source", children: [] },
        ],
      },
      {
        id: "n4",
        label: "Onboarding",
        children: [
          { id: "n4-1", label: "2 putaran usability test", children: [] },
          { id: "n4-2", label: "8 peserta", children: [] },
        ],
      },
    ],
  },
};

const transcriptMain = [
  {
    speaker: "Speaker A",
    start: 0,
    end: 12,
    text: "Oke, kita mulai dari status rilis minggu ini. Ada yang perlu ditambahkan sebelum saya lanjut?",
  },
  {
    speaker: "Speaker B",
    start: 12,
    end: 41,
    text: "Ada satu hal. Di rekaman mingguan, audionya terpotong di sepuluh menit pertama. Jadi transkrip yang kita pakai untuk evaluasi tidak lengkap.",
  },
  {
    speaker: "Speaker A",
    start: 41,
    end: 58,
    text: "Itu masalah karena kita bergantung pada transkrip untuk catatan keputusan. Sudah dicek di perangkat lain?",
  },
  {
    speaker: "Speaker B",
    start: 58,
    end: 96,
    text: "Baru di desktop. Besok saya uji di Android dan iPhone. Kalau terulang, kemungkinan masalahnya di encoder audio, bukan di jaringan.",
  },
  {
    speaker: "Speaker C",
    start: 96,
    end: 134,
    text: "Kalau soal waktu, saya lebih memilih menunda rilis dua minggu daripada mengirim onboarding yang belum stabil. Tim QA butuh waktu menguji alur baru.",
  },
  {
    speaker: "Speaker A",
    start: 134,
    end: 168,
    text: "Setuju. Jadi rilis kita geser ke 20 Desember. Design freeze Jumat supaya engineering punya ruang perbaikan.",
  },
  {
    speaker: "Speaker C",
    start: 168,
    end: 205,
    text: "Untuk anggaran lisensi tools, angkanya naik 18 persen tahun depan. Finance minta justifikasi sebelum Desember.",
  },
  {
    speaker: "Speaker B",
    start: 205,
    end: 238,
    text: "Kita bisa tekan ke 12 persen dengan memindahkan dua dashboard internal ke alternatif open source. Saya siapkan perbandingannya minggu depan.",
  },
  {
    speaker: "Speaker A",
    start: 238,
    end: 262,
    text: "Baik. Poin terakhir: onboarding baru sudah dua putaran usability test, delapan peserta, dan tidak ada blocker besar.",
  },
  {
    speaker: "Speaker C",
    start: 262,
    end: 284,
    text: "Berarti sisanya eksekusi. Saya akan koordinasi dengan QA untuk jadwal regresi.",
  },
];

const actionItemsMain = [
  {
    id: "a1",
    task: "Uji kualitas rekaman di Android dan iPhone",
    assignee: "Budi",
    due_date: "11 Des",
    is_completed: true,
  },
  {
    id: "a2",
    task: "Siapkan changelog untuk rilis 20 Desember",
    assignee: "Sari",
    due_date: "18 Des",
    is_completed: false,
  },
  {
    id: "a3",
    task: "Kirim perbandingan alternatif open source ke finance",
    assignee: "Budi",
    due_date: "16 Des",
    is_completed: false,
  },
  {
    id: "a4",
    task: "Jadwalkan design freeze Jumat",
    assignee: null,
    due_date: "12 Des",
    is_completed: false,
  },
  {
    id: "a5",
    task: "Koordinasi jadwal regresi dengan QA",
    assignee: "Sari",
    due_date: null,
    is_completed: false,
  },
];

const seedNotes = [
  {
    id: "weekly-product-sync",
    title: "Weekly Product Sync",
    created_at: new Date(now - 2 * HOUR).toISOString(),
    duration_seconds: 2052,
    status: "completed",
    transcript: transcriptMain,
    summary: summaryMain,
    mind_map: mindMapMain,
    action_items: actionItemsMain,
  },
  {
    id: "design-review-sidebar",
    title: "Design Review — Sidebar",
    created_at: new Date(now - 26 * HOUR).toISOString(),
    duration_seconds: 1140,
    status: "completed",
    transcript: transcriptMain.slice(0, 5),
    summary: summaryShort,
    mind_map: {
      root: {
        id: "root",
        label: "Review Sidebar",
        children: [
          {
            id: "d1",
            label: "Struktur",
            children: [{ id: "d1-1", label: "Sesuai design system", children: [] }],
          },
          {
            id: "d2",
            label: "Kontras",
            children: [{ id: "d2-1", label: "Metadata 3.8:1 → 4.5:1", children: [] }],
          },
        ],
      },
    },
    action_items: [
      {
        id: "b1",
        task: "Naikkan kontras teks metadata ke 4.5:1",
        assignee: "Sari",
        due_date: null,
        is_completed: false,
      },
      {
        id: "b2",
        task: "Tambah state hover pada item aktif",
        assignee: null,
        due_date: null,
        is_completed: true,
      },
    ],
  },
  {
    id: "transcribing-customer-interview",
    title: "Customer Interview — Fintech",
    created_at: new Date(now - 20 * 60_000).toISOString(),
    duration_seconds: 1760,
    status: "transcribing",
    transcript: null,
    summary: null,
    mind_map: null,
    action_items: [],
  },
  {
    id: "failed-standup",
    title: "Daily Standup",
    created_at: new Date(now - 4 * HOUR).toISOString(),
    duration_seconds: 0,
    status: "failed",
    error_message:
      "Audio terlalu pendek atau tidak terdeteksi percakapan yang jelas.",
    transcript: null,
    summary: null,
    mind_map: null,
    action_items: [],
  },
  {
    id: "q4-planning",
    title: "Q4 Planning",
    created_at: new Date(now - 6 * 24 * HOUR).toISOString(),
    duration_seconds: 4380,
    status: "completed",
    transcript: transcriptMain.slice(0, 8),
    summary: summaryMain,
    mind_map: mindMapMain,
    action_items: actionItemsMain.slice(0, 3),
  },
];

function readNotes() {
  try {
    const raw = localStorage.getItem(NOTES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.map((note) => ({
          ...note,
          is_pinned: note.is_pinned === true,
          pinned_at:
            note.is_pinned === true && typeof note.pinned_at === "string"
              ? note.pinned_at
              : null,
        }));
      }
    }
  } catch {}
  const notes = seedNotes.map((note) => ({
    ...note,
    is_pinned: false,
    pinned_at: null,
  }));
  writeNotes(notes);
  return notes;
}

function writeNotes(notes) {
  try {
    localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
  } catch {}
}

/* ---------------- notes ---------------- */

export function getNotes() {
  return readNotes().sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
  );
}

export function getNote(id) {
  return readNotes().find((note) => note.id === id) || null;
}

export function updateNote(id, patch) {
  const notes = readNotes();
  const index = notes.findIndex((note) => note.id === id);
  if (index < 0) return null;
  notes[index] = { ...notes[index], ...patch };
  writeNotes(notes);
  return notes[index];
}

export function setNotePinned(id, isPinned) {
  if (typeof isPinned !== "boolean") {
    throw new TypeError("Note pin state must be a boolean.");
  }

  const notes = readNotes();
  const index = notes.findIndex((note) => note.id === id);
  if (index < 0) return null;

  notes[index] = {
    ...notes[index],
    is_pinned: isPinned,
    pinned_at: isPinned ? new Date().toISOString() : null,
  };
  localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
  return notes[index];
}

export function deleteNote(id) {
  writeNotes(readNotes().filter((note) => note.id !== id));
}

export function toggleActionItem(noteId, itemId) {
  const notes = readNotes();
  const note = notes.find((item) => item.id === noteId);
  if (!note) return null;
  note.action_items = (note.action_items || []).map((item) =>
    item.id === itemId ? { ...item, is_completed: !item.is_completed } : item,
  );
  writeNotes(notes);
  return note.action_items.find((item) => item.id === itemId) || null;
}

/** Create a note from an uploaded file. Pipeline is simulated locally. */
export function createNoteFromFile(file) {
  const notes = readNotes();
  const id = `upload-${Date.now().toString(36)}`;
  const title = (file.name || "Untitled Meeting").replace(/\.[^.]+$/, "");
  const note = {
    id,
    title,
    created_at: new Date().toISOString(),
    duration_seconds: 0,
    status: "uploading",
    is_pinned: false,
    pinned_at: null,
    transcript: null,
    summary: null,
    mind_map: null,
    action_items: [],
    audio_name: file.name,
  };
  notes.unshift(note);
  writeNotes(notes);
  return note;
}

export function retryNote(id) {
  return updateNote(id, { status: "uploading", error_message: null });
}

/** Advance a simulated pipeline one step. Returns the updated note. */
export function advancePipeline(id) {
  const note = getNote(id);
  if (!note) return null;
  if (note.status === "uploading") {
    return updateNote(id, { status: "transcribing" });
  }
  if (note.status === "transcribing") {
    return updateNote(id, { status: "analyzing" });
  }
  if (note.status === "analyzing") {
    const source = getNote("weekly-product-sync");
    return updateNote(id, {
      status: "completed",
      duration_seconds: note.duration_seconds || 1820,
      transcript: source ? source.transcript : transcriptMain,
      summary: source ? source.summary : summaryMain,
      mind_map: source ? source.mind_map : mindMapMain,
      action_items: source ? source.action_items : actionItemsMain,
    });
  }
  return note;
}

/* ---------------- demo session ---------------- */

export function getSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.email) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function signIn({ email, name }) {
  const session = { email, name, at: new Date().toISOString() };
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {}
  return session;
}

export function signOut() {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {}
}

/** Redirect to login when there is no demo session. Returns the session. */
export function requireSession() {
  const session = getSession();
  if (!session) {
    const next = location.pathname.split("/").pop() + location.search;
    location.replace(`login.html?next=${encodeURIComponent(next)}`);
    return null;
  }
  return session;
}
