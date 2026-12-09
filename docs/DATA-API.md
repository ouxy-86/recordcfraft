# Data, API, dan Kebutuhan AI — recordcfraft

Turunan PRD §3, §4, §6. Semua nama kolom mengikuti PRD.

---

## 1. Supabase

### 1.1 Skema final

```sql
-- profil publik, disinkronkan dari auth.users
create table public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  created_at timestamptz default now()
);

create type note_status as enum
  ('uploading','transcribing','analyzing','completed','failed');

create table public.notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  title text not null default 'Untitled Meeting',
  audio_url text not null,              -- simpan path storage, bukan URL publik
  duration_seconds integer,
  status note_status not null default 'uploading',
  error_message text,
  transcript jsonb,                     -- [{speaker,start,end,text}]
  summary jsonb,                        -- {overview,key_points[],decisions[]}
  mind_map jsonb,                       -- {root:{id,label,children[]}}   ← D2
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table public.action_items (
  id uuid primary key default gen_random_uuid(),
  note_id uuid not null references public.notes(id) on delete cascade,
  task text not null,
  assignee text,
  due_date text,
  is_completed boolean not null default false,
  position integer not null default 0,
  created_at timestamptz default now()
);

-- usulan tambahan untuk worker (D1)
create type job_status as enum ('pending','running','done','failed');

create table public.jobs (
  id uuid primary key default gen_random_uuid(),
  note_id uuid not null references public.notes(id) on delete cascade,
  stage text not null,                   -- 'transcribe' | 'analyze'
  status job_status not null default 'pending',
  attempts integer not null default 0,
  last_error text,
  run_after timestamptz not null default now(),
  locked_at timestamptz,
  created_at timestamptz default now()
);
```

### 1.2 Index

```sql
create index notes_user_created_idx on public.notes (user_id, created_at desc);
create index notes_status_idx on public.notes (status) where status in ('uploading','transcribing','analyzing');
create index action_items_note_idx on public.action_items (note_id, position);
create index jobs_pending_idx on public.jobs (run_after) where status = 'pending';
```

### 1.3 Trigger

```sql
-- updated_at otomatis
create function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

create trigger notes_touch before update on public.notes
for each row execute function public.touch_updated_at();

-- sinkronisasi auth.users -> public.users
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.users (id, email)
  values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();
```

### 1.4 RLS

```sql
alter table public.users enable row level security;
alter table public.notes enable row level security;
alter table public.action_items enable row level security;
alter table public.jobs enable row level security; -- hanya service role

-- users: baca profil sendiri
create policy users_select_self on public.users
for select using (id = auth.uid());

-- notes: pemilik penuh
create policy notes_select_own on public.notes
for select using (user_id = auth.uid());
create policy notes_insert_own on public.notes
for insert with check (user_id = auth.uid());
create policy notes_update_own on public.notes
for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy notes_delete_own on public.notes
for delete using (user_id = auth.uid());

-- action_items: kepemilikan lewat note
create policy ai_select_own on public.action_items
for select using (exists (
  select 1 from public.notes n where n.id = note_id and n.user_id = auth.uid()));
create policy ai_update_own on public.action_items
for update using (exists (
  select 1 from public.notes n where n.id = note_id and n.user_id = auth.uid()));
-- insert/delete hanya lewat service role (pipeline AI)

-- jobs: tanpa policy → tidak bisa diakses klien
```

Catatan: `notes` tidak punya policy update untuk kolom status bagi klien. Jika perlu, buat policy terpisah atau pakai route server dengan `service_role`.

### 1.5 Storage

```
bucket: audio-uploads   (private)
path:   {user_id}/{note_id}.{ext}
limit:  50MB per objek
mime:   audio/mpeg, audio/wav, audio/x-wav, audio/mp4, audio/x-m4a,
        audio/webm, audio/ogg
```

Policy:

```sql
create policy audio_insert_own on storage.objects
for insert to authenticated
with check (bucket_id = 'audio-uploads'
            and (storage.foldername(name))[1] = auth.uid()::text);

create policy audio_select_own on storage.objects
for select to authenticated
using (bucket_id = 'audio-uploads'
       and (storage.foldername(name))[1] = auth.uid()::text);

create policy audio_delete_own on storage.objects
for delete to authenticated
using (bucket_id = 'audio-uploads'
       and (storage.foldername(name))[1] = auth.uid()::text);
```

Akses baca di klien: signed URL 60 menit, dibuat server. Jangan gunakan `getPublicUrl`.

### 1.6 Auth

- Magic link + OTP 6 digit, aktif di dashboard Supabase.
- Redirect `SITE_URL/auth/callback`.
- Email template: subjek "Masuk ke recordcfraft", isi menyertakan tautan dan `{{ .Token }}`.
- Session via `@supabase/ssr` (cookie HTTP-only, refresh di middleware).
- Batas kirim ulang: 60 detik (aturan UI), rate limit Supabase tidak diubah tanpa perlu.

### 1.7 Realtime

PRD mengizinkan polling 3 detik atau Realtime. **Pilihan: polling.** Alasan: satu halaman, satu note, dampak DB kecil, tanpa biaya koneksi. Realtime menjadi opsi bila polling terbukti lambat.

---

## 2. API

Semua route memakai sesi server; `user_id` tidak pernah dari body.

| Metode | Path | Masuk | Keluar | Status galat |
|---|---|---|---|---|
| POST | `/api/notes/signed-upload` | `{ fileName, fileSize, mimeType }` | `{ path, token, noteId }` | 400 format/ukuran, 401 |
| POST | `/api/notes/upload` | `{ noteId, path, title, durationSeconds }` | `{ id, status }` | 400, 401, 409 |
| GET | `/api/notes` | – | `NoteListItem[]` | 401 |
| GET | `/api/notes/[id]` | – | `NoteDetail` | 401, 404 |
| PATCH | `/api/notes/[id]` | `{ title }` | `{ id, title }` | 400, 401, 404 |
| DELETE | `/api/notes/[id]` | – | `204` | 401, 404 |
| POST | `/api/notes/[id]/retry` | – | `{ status: 'transcribing' }` | 409 bila status bukan `failed` |
| PATCH | `/api/action-items/[id]` | `{ isCompleted }` | `{ id, isCompleted }` | 401, 404 |
| POST | `/api/jobs/tick` | header cron secret | `{ processed }` | 401 |

`GET /api/notes/[id]` mengembalikan seluruh kolom note + `action_items` terurut `position`. Frontend mengabaikan `audio_url` mentah dan memakai `audioSignedUrl` yang dibuat server (masa berlaku 60 menit).

Bentuk galat seragam: `{ error: { code, message } }`. Pesan berbahasa Indonesia, siap tampil.

---

## 3. Pipeline AI

### 3.1 Tahap

```
[1] upload      klien → storage (signed URL), route hanya metadata
[2] transcribe  STT → [{speaker,start,end,text}] → notes.transcript, status=analyzing
[3] analyze     LLM → validasi Zod → notes.summary/mind_map, action_items, title, status=completed
[4] gagal       status=failed + error_message, job=done
```

Idempotensi:
- Job `transcribe` hanya jalan bila `transcript` null.
- Job `analyze` hanya jalan bila `summary` null.
- Penulisan `action_items`: hapus baris lama note itu lebih dulu, lalu insert (dalam satu transaksi/`rpc`).
- Worker mengunci baris: `update jobs set status='running', locked_at=now() where id = (select id from jobs where status='pending' and run_after <= now() order by run_after limit 1 for update skip locked) returning *`.

### 3.2 Ambang transkrip

Jika `transcript` kosong atau total kata < 10 → hentikan sebelum LLM, `status='failed'`, pesan persis:
`Audio terlalu pendek atau tidak terdeteksi percakapan yang jelas.`

### 3.3 Skema Zod (kontrak LLM)

```ts
const MindNode: z.ZodType<MindNode> = z.lazy(() =>
  z.object({
    id: z.string().min(1),
    label: z.string().min(1).max(120),
    children: z.array(MindNode).default([]),
  })
);

export const AiResult = z.object({
  suggested_title: z.string().min(1).max(80),
  summary: z.object({
    overview: z.string().min(1),
    key_points: z.array(z.string().min(1)).default([]),
    decisions: z.array(z.string().min(1)).default([]),
  }),
  mind_map: z.object({ root: MindNode }),
  action_items: z.array(z.object({
    task: z.string().min(1),
    assignee: z.string().nullable().default(null),
    due_date: z.string().nullable().default(null),
  })).default([]),
});
```

Batasan tambahan sebelum simpan:
- Kedalaman mind map maks 4, total node maks 60 (cegah kanvas rusak).
- Judul: ambil `suggested_title`, potong jadi 6 kata (D7).
- `assignee`/`due_date` dibiarkan `null` bila tidak disebut. Jangan mengarang.

### 3.4 Retry

- 1x retry otomatis bila parsing/validasi gagal (PRD §6.3).
- Retry manual hanya bila `status='failed'`; kembali ke tahap yang gagal (D5).
- Maks 3 percobaan per job, backoff 30s / 2m / 10m.

### 3.5 STT

Deepgram Nova-2 (D3): `diarize=true`, `punctuate=true`, `smart_format=true`, `utterances=true`. Hasil `utterances` dipetakan ke `{speaker: "Speaker A", start, end, text}`. Durasi dari metadata STT mengisi `duration_seconds` bila kosong.

Alternatif Whisper: hanya bila user menolak Deepgram; konsekuensinya label pembicara harus dibuat sendiri (diarisasi manual di klien) — tidak direkomendasikan.

### 3.6 Batas dan biaya

| Batas | Nilai |
|---|---|
| Ukuran file | 50MB (klien + server + bucket) |
| Ekstensi | mp3, wav, m4a, webm, ogg |
| Perkiraan durasi pada 50MB | ~1 jam (mp3 128kbps) |
| Batas STT async | sesuai provider; tolak audio > 3 jam |

---

## 4. Environment

```bash
# .env.example — tanpa nilai rahasia
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
NEXT_PUBLIC_SITE_URL=

STT_PROVIDER=deepgram
DEEPGRAM_API_KEY=

LLM_PROVIDER=openai
OPENAI_API_KEY=
# ANTHROPIC_API_KEY=

CRON_SECRET=
```

Semua kecuali `NEXT_PUBLIC_*` hanya dipakai di server. Tambahkan validasi env saat start (Zod) agar salah konfigurasi gagal cepat.

---

## 5. Yang harus disiapkan pemilik project

1. Project Supabase + URL dan anon key.
2. Service role key (server saja).
3. API key STT dan LLM.
4. Konfirmasi D1–D8 di `docs/ARCHITECTURE.md`.
5. Target deploy (default Vercel) dan apakah Vercel Cron tersedia.
