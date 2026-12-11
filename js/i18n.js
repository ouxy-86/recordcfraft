/* ---------------------------------------------------------------
   recordcfraft — vanilla build
   Central translation store. Every UI string lives here.
   Original meeting content (transcripts, summaries, note titles,
   task text) is data and is never translated.
   --------------------------------------------------------------- */

const dictionaries = {
  id: {
    "common.appName": "recordcfraft",
    "common.skipToContent": "Lewati ke konten",
    "common.save": "Simpan",
    "common.cancel": "Batal",
    "common.delete": "Hapus",
    "common.deleting": "Menghapus…",
    "common.backToDashboard": "Kembali ke dashboard",
    "common.backToHome": "Kembali ke halaman utama",
    "common.user": "Pengguna",
    "common.saved": "Tersimpan",
    "common.copied": "Tersalin",
    "common.ready": "Siap",
    "common.language": "Bahasa",
    "common.theme": "Tema",
    "common.indonesian": "Bahasa Indonesia",
    "common.english": "English",
    "common.lightMode": "Mode Terang",
    "common.darkMode": "Mode Gelap",
    "common.lightShort": "Terang",
    "common.darkShort": "Gelap",
    "common.preferences": "Pengaturan tampilan",
    "common.showPreferences": "Pengaturan bahasa dan tema",
    "common.closeMenu": "Tutup menu",
    "common.openMenu": "Buka menu",
    "common.backToTop": "Kembali ke atas",

    "sidebar.newNote": "Catatan Baru",
    "sidebar.notes": "Catatan",
    "sidebar.pinned": "Disematkan",
    "sidebar.notesList": "Daftar catatan",
    "sidebar.pinNote": "Sematkan catatan",
    "sidebar.unpinNote": "Lepas sematan",
    "sidebar.pinFailed": "Sematan catatan tidak dapat diperbarui. Coba lagi.",
    "sidebar.logout": "Keluar",
    "sidebar.profileMenu": "Menu profil",
    "sidebar.accountSettings": "Pengaturan Akun",
    "sidebar.empty": "Belum ada catatan. Unggah rekaman pertama Anda.",

    "upload.greeting": "Halo {name}, ada rapat apa hari ini?",
    "upload.subtitle":
      "Unggah rekaman meeting. Kami buat transkrip, ringkasan, peta pikiran, dan daftar tugas secara otomatis.",
    "upload.dropTitle": "Seret dan letakkan audio meeting di sini",
    "upload.or": "atau",
    "upload.browseFiles": "Pilih File",
    "upload.fromDevice": "dari perangkat Anda",
    "upload.supportedFormats": "Format yang Didukung",
    "upload.formatsLine": "MP3, WAV, M4A, WEBM, OGG · Maks. 50MB",
    "upload.maximumFileSize": "Ukuran Maksimal File",
    "upload.fileTooLarge": "Ukuran file {size}MB. Maksimal 50MB.",
    "upload.unsupportedFormat":
      "Format tidak didukung. Gunakan MP3, WAV, M4A, WEBM, atau OGG.",
    "upload.uploadingAudio": "Mengunggah Audio",
    "upload.progressLabel": "Progres unggahan",
    "upload.cancelUpload": "Batalkan unggahan",
    "upload.done": "Selesai",
    "upload.openingNote": "Membuka catatan…",
    "upload.keepTabOpen": "Jangan tutup tab ini.",
    "upload.privacyNote":
      "Rekaman disimpan privat dan hanya bisa diakses akun Anda.",

    "processing.uploadingAudio": "Mengunggah Audio",
    "processing.uploadingHint": "Berkas tersimpan",
    "processing.transcribingSpeech": "Mentranskripsikan Percakapan",
    "processing.transcribingHint": "Pemisahan pembicara dan timestamp",
    "processing.analyzingMeeting": "Menganalisis Meeting",
    "processing.analyzingHint": "Model bahasa menyusun artefak",
    "processing.generatingSummary": "Membuat Ringkasan",
    "processing.processing": "Memproses",
    "processing.processingTitle": "Sedang memproses rekaman",
    "processing.processingHint": "Biasanya 1–3 menit untuk rekaman 30 menit.",
    "processing.done": "Selesai",
    "processing.waiting": "Menunggu",
    "processing.failed": "Gagal",
    "processing.processingFailed": "Pemrosesan Gagal",
    "processing.failedFallback":
      "Terjadi kesalahan saat memproses rekaman ini.",
    "processing.tryAgain": "Coba Lagi",
    "processing.retrying": "Mencoba lagi…",
    "processing.closeTabHint":
      "Anda bisa menutup tab ini. Proses tetap berjalan dan catatan muncul di sidebar setelah selesai.",

    "workspace.summary": "Ringkasan",
    "workspace.transcript": "Transkrip",
    "workspace.mindMap": "Peta Pikiran",
    "workspace.actionItems": "Daftar Tugas",
    "workspace.sectionLabel": "Bagian catatan",
    "workspace.openActions": "{count} belum selesai",
    "workspace.noteActions": "Aksi catatan",
    "workspace.renameTitle": "Ganti judul",
    "workspace.deleteNote": "Hapus catatan",
    "workspace.noteTitle": "Judul catatan",
    "workspace.clickToRename": "Klik untuk mengganti judul",
    "workspace.mindMapUnavailable": "Peta pikiran tidak tersedia.",
    "workspace.noteNotFound": "Catatan tidak ditemukan",
    "workspace.noteNotFoundHint": "Catatan ini mungkin sudah dihapus.",
    "workspace.noteMetadata": "Catatan",

    "summary.title": "Ringkasan",
    "summary.executiveOverview": "Ringkasan Eksekutif",
    "summary.keyDiscussionPoints": "Poin Diskusi Utama",
    "summary.decisions": "Keputusan",
    "summary.copySummary": "Salin Ringkasan",
    "summary.copied": "Tersalin",
    "summary.noKeyPoints": "Tidak ada poin diskusi yang terdeteksi.",

    "transcript.speaker": "Pembicara",
    "transcript.searchTranscript": "Cari Transkrip",
    "transcript.searchPlaceholder": "Cari di transkrip…",
    "transcript.clearSearch": "Hapus pencarian",
    "transcript.previousResult": "Hasil sebelumnya",
    "transcript.nextResult": "Hasil berikutnya",
    "transcript.noResultsFound": "Tidak Ada Hasil",
    "transcript.noResultsFor": "Tidak ditemukan “{query}”.",
    "transcript.noResultsHint": "Coba kata lain atau periksa ejaan.",
    "transcript.unavailable": "Transkrip tidak tersedia.",
    "transcript.playFrom": "Putar dari {time}",
    "transcript.position": "Posisi",

    "actions.title": "Daftar Tugas",
    "actions.assignee": "Penanggung Jawab",
    "actions.dueDate": "Tenggat Waktu",
    "actions.completed": "Selesai",
    "actions.pending": "Belum Selesai",
    "actions.progress": "Progres daftar tugas",
    "actions.progressLabel": "{done} dari {total} tugas selesai",
    "actions.allDone": "Semua tugas selesai.",
    "actions.empty":
      "Tidak ada tugas spesifik yang terdeteksi dari rekaman ini.",

    "player.play": "Putar",
    "player.pause": "Jeda",
    "player.playbackSpeed": "Kecepatan Pemutaran",
    "player.audioPosition": "Posisi audio",
    "player.positionOf": "{current} dari {duration}",
    "player.back5": "Mundur 5 detik",
    "player.forward5": "Maju 5 detik",
    "player.audioControls": "Kontrol audio",

    "mindMap.label": "Peta pikiran, seret untuk menggeser",
    "mindMap.collapse": "Ciutkan {label}",
    "mindMap.expand": "Bentangkan {label}",
    "mindMap.zoomOut": "Perkecil",
    "mindMap.zoomIn": "Perbesar",
    "mindMap.fitToScreen": "Sesuaikan ke layar",
    "mindMap.expandAll": "Bentangkan semua cabang",
    "mindMap.dragToPan": "Seret untuk menggeser",

    "deleteDialog.title": "Hapus catatan?",
    "deleteDialog.message":
      "Catatan “{title}” dan file audionya akan dihapus permanen. Tindakan ini tidak bisa dibatalkan.",

    "status.processing": "Memproses",
    "status.processingCompact": "Proses",
    "status.failed": "Gagal",
    "status.completed": "Selesai",
    "status.uploading": "Mengunggah",
    "status.transcribing": "Transkripsi",
    "status.analyzing": "Analisis",

    "login.emailLabel": "Email",
    "login.emailPlaceholder": "nama@perusahaan.com",
    "login.emailStageTitle": "Masuk ke workspace",
    "login.emailStageHint": "Gunakan email apa saja. Kode 6 digit apa saja diterima.",
    "login.sending": "Mengirim…",
    "login.sendLink": "Kirim tautan",
    "login.demoNote":
      "Mode demo lokal. Data disimpan di browser ini saja. Masukkan email apa saja, kode 123456, lalu nama Anda.",
    "login.codeStageTitle": "Masukkan kode",
    "login.codeStageHint": "Masuk sebagai {email}.",
    "login.changeEmail": "Ubah email",
    "login.codeLabel": "Kode 6 digit",
    "login.continue": "Lanjut",
    "login.demoHint": "Mode demo: kode apa saja diterima.",
    "login.resend": "Kirim ulang",
    "login.nameStageTitle": "Siapa nama Anda?",
    "login.nameStageHint": "Nama ini muncul di sapaan workspace Anda.",
    "login.nameLabel": "Nama pengguna",
    "login.namePlaceholder": "Misalnya Andi",
    "login.nameHint": "Muncul sebagai “Halo {name}” di dashboard.",
    "login.creatingWorkspace": "Membuat workspace…",
    "login.enterWorkspace": "Masuk ke workspace",
    "login.backToCode": "Kembali ke kode",
    "login.invalidEmail": "Masukkan alamat email yang valid.",
    "login.invalidCode": "Masukkan 6 digit kode.",
    "login.invalidName": "Isi nama pengguna minimal 2 huruf.",
    "login.loginFailed": "Gagal masuk. Coba lagi.",
    "login.digit": "Digit {index}",

    "dates.justNow": "baru saja",
    "duration.hoursMinutes": "{hours}j {minutes}m",
    "duration.minutes": "{minutes} menit",

    "toast.titleSaved": "Judul tersimpan.",
    "toast.summaryCopied": "Ringkasan tersalin ke papan klip.",
    "toast.pending": "Mode demo lokal: data disimpan di browser ini saja.",

    "landing.nav.product": "Produk",
    "landing.nav.features": "Fitur",
    "landing.nav.how": "Cara Kerja",
    "landing.nav.resources": "Sumber Daya",
    "landing.nav.signIn": "Masuk",
    "landing.nav.getStarted": "Mulai Sekarang",
    "landing.primaryNav": "Navigasi utama",
    "landing.mobileNav": "Navigasi seluler",
    "landing.scrollProgress": "Progres halaman",

    "landing.hero.eyebrow": "AI meeting notetaker",
    "landing.hero.title": "Setiap rapat, kembali fokus.",
    "landing.hero.subtitle":
      "Ubah percakapan menjadi wawasan yang jelas, pengetahuan yang tersusun, dan langkah berikutnya yang bisa dikerjakan.",
    "landing.hero.primary": "Mulai Sekarang",
    "landing.hero.secondary": "Lihat cara kerjanya",
    "landing.hero.speakerId": "Identifikasi pembicara",
    "landing.hero.summary": "Ringkasan eksekutif",
    "landing.hero.mindMap": "Peta pikiran interaktif",
    "landing.hero.actionItems": "Daftar tugas",
    "landing.hero.summaryCard": "Summary ready",
    "landing.hero.summaryCardText":
      "Executive summary, key points and decisions",
    "landing.hero.summaryCardMeta": "Generated 12 seconds after upload",
    "landing.hero.actionsCard": "Action items",
    "landing.hero.actionsCardText":
      "3 tasks assigned with owners and due dates",
    "landing.hero.actionsCardMeta": "Synced to the workspace",

    "landing.product.eyebrow": "Produk",
    "landing.product.title": "Rapat selesai.",
    "landing.product.titleGold": "Pekerjaan dimulai.",
    "landing.product.body1":
      "Satu unggahan menghasilkan empat artefak. Tanpa mencatat, tanpa mendengar ulang, tanpa tindak lanjut yang tercecer — workspace yang sama menyimpan transkrip, ringkasan, peta diskusi, dan tugas yang lahir darinya.",
    "landing.product.body2":
      "Semua tetap di satu tempat, dan setiap artefak menunjuk kembali ke momen asalnya.",
    "landing.product.transcript": "Transkrip",
    "landing.product.transcriptText":
      "Setiap pembicara dipisahkan, setiap baris tersambung ke rekaman.",
    "landing.product.summary": "Ringkasan eksekutif",
    "landing.product.summaryText":
      "Ikhtisar, poin yang penting, dan keputusan yang diambil.",
    "landing.product.mindMap": "Peta pikiran",
    "landing.product.mindMapText":
      "Percakapan sebagai hierarki yang bisa dibuka dan diikuti.",
    "landing.product.actions": "Daftar tugas",
    "landing.product.actionsText":
      "Tugas dengan penanggung jawab dan tenggat, siap dicentang.",

    "landing.features.eyebrow": "Fitur",
    "landing.features.title": "Empat artefak, dari satu rekaman.",
    "landing.features.note":
      "Semuanya dibuat dari transkrip yang sama, jadi tidak pernah saling bertentangan.",
    "landing.features.one.title": "Transkripsi cerdas",
    "landing.features.one.lead":
      "Identifikasi pembicara, timestamp, dan transkrip yang bisa dicari.",
    "landing.features.one.body":
      "Setiap suara diberi label, setiap baris diberi waktu, dan setiap timestamp memindahkan audio ke momen itu. Cari seluruh percakapan dan langsung menuju jawabannya.",
    "landing.features.one.point1": "Pemisahan pembicara",
    "landing.features.one.point2": "Transkrip bisa dicari",
    "landing.features.one.point3": "Timestamp sekali klik",
    "landing.features.two.title": "Ringkasan eksekutif",
    "landing.features.two.lead":
      "Ikhtisar, poin penting, dan keputusan — dalam satu bacaan.",
    "landing.features.two.body":
      "Ringkasan menyimpan konteks diskusi, poin yang menggerakkannya, dan keputusan yang disepakati. Keputusan hanya dicatat bila rapat benar-benar mengambilnya.",
    "landing.features.two.point1": "Konteks dalam satu paragraf",
    "landing.features.two.point2": "Poin diskusi utama",
    "landing.features.two.point3": "Keputusan, bila ada",
    "landing.features.three.title": "Peta pikiran interaktif",
    "landing.features.three.lead":
      "Lihat bagaimana percakapan tersusun.",
    "landing.features.three.body":
      "Topik bersarang di bawah subjek utama sehingga Anda bisa mengikuti satu alur tanpa membaca seluruh transkrip. Buka cabang, tutup lagi, perkecil ke seluruh gambar.",
    "landing.features.three.point1": "Topik bersarang",
    "landing.features.three.point2": "Buka dan tutup cabang",
    "landing.features.three.point3": "Geser dan perbesar",
    "landing.features.four.title": "Daftar tugas",
    "landing.features.four.lead":
      "Tugas dengan penanggung jawab dan tenggat, siap dicentang.",
    "landing.features.four.body":
      "Setiap tugas menyebut siapa yang mengambilnya dan kapan tenggatnya, bila rapat menyebutkannya. Mencentang tugas langsung memperbarui hitungan dan tetap tersimpan di workspace.",
    "landing.features.four.point1": "Penanggung jawab dan tenggat",
    "landing.features.four.point2": "Progres sekilas",
    "landing.features.four.point3": "Centang instan",
    "landing.features.searchTranscript": "Cari transkrip",
    "landing.features.results": "12 hasil",
    "landing.features.seekHint": "Klik timestamp untuk memindahkan audio ke sana",
    "landing.features.overview": "Ringkasan eksekutif",
    "landing.features.keyPoints": "Poin diskusi utama",
    "landing.features.decisions": "Keputusan",
    "landing.features.openBranch": "Buka cabang",

    "landing.workflow.eyebrow": "Cara Kerja",
    "landing.workflow.title": "Dari satu berkas menjadi workspace yang selesai.",
    "landing.workflow.body":
      "Pipeline berjalan bertahap dan catatan menunjukkan posisinya. Bila satu tahap gagal, alasannya ditampilkan dan proses bisa dimulai lagi.",
    "landing.workflow.status": "Status mengikuti backend, bukan timer",
    "landing.workflow.one.title": "Unggah audio",
    "landing.workflow.one.text":
      "Letakkan rekaman dari alat meeting apa saja. MP3, WAV, M4A, WEBM, atau OGG, maksimal 50 MB.",
    "landing.workflow.one.meta": "Satu berkas, satu catatan",
    "landing.workflow.two.title": "Transkripsi suara",
    "landing.workflow.two.text":
      "Suara dipisahkan dan setiap baris diberi waktu. Transkrip muncul saat ditulis.",
    "landing.workflow.two.meta": "Pembicara dan timestamp",
    "landing.workflow.three.title": "Analisis meeting",
    "landing.workflow.three.text":
      "Transkrip dibaca untuk konteks, keputusan, dan komitmen, lalu diperiksa dengan skema yang ketat.",
    "landing.workflow.three.meta": "Ringkasan, peta, dan tugas",
    "landing.workflow.four.title": "Buat workspace",
    "landing.workflow.four.text":
      "Catatan terbuka dengan keempat artefak siap dibaca, dicari, dan dicentang.",
    "landing.workflow.four.meta": "Tidak ada yang perlu ditulis lagi",

    "landing.resources.eyebrow": "Sumber Daya",
    "landing.resources.title": "Semua yang dibutuhkan sebelum unggahan pertama.",
    "landing.resources.one.title": "Mulai",
    "landing.resources.one.tag": "Panduan",
    "landing.resources.one.text":
      "Unggah rekaman pertama dan baca workspace yang dihasilkannya.",
    "landing.resources.two.title": "Format rekaman",
    "landing.resources.two.tag": "Referensi",
    "landing.resources.two.text":
      "Berkas apa yang diterima, seberapa besar, dan apa yang terjadi pada bagian hening.",
    "landing.resources.three.title": "Keamanan dan privasi",
    "landing.resources.three.tag": "Referensi",
    "landing.resources.three.text":
      "Penyimpanan audio privat, tautan bertanda tangan, dan isolasi data antar akun.",

    "landing.cta.eyebrow": "Mulai dari satu rekaman",
    "landing.cta.title": "Bawa setiap rapat kembali fokus.",
    "landing.cta.body":
      "Masuk dengan email Anda. Unggah rekaman dan lihat sendiri transkrip, ringkasan, peta, dan tugasnya.",
    "landing.cta.primary": "Mulai Sekarang",
    "landing.cta.secondary": "Buka workspace",

    "landing.footer.tagline":
      "AI notetaker untuk tim yang lebih suka menyelesaikan rapat daripada menulis laporannya.",
    "landing.footer.product": "Produk",
    "landing.footer.workspace": "Workspace",
    "landing.footer.resources": "Sumber Daya",
    "landing.footer.overview": "Ikhtisar",
    "landing.footer.signIn": "Masuk",
    "landing.footer.dashboard": "Dashboard",
    "landing.footer.newNote": "Catatan baru",
    "landing.footer.gettingStarted": "Mulai",
    "landing.footer.formats": "Format rekaman",
    "landing.footer.security": "Keamanan",
    "landing.footer.builtWith": "Dibuat dengan HTML, CSS dan JavaScript.",

    "preview.sidebarNew": "+ New note",
    "preview.sidebarNotes": "Notes",
    "preview.ready": "Ready",
    "preview.meta": "Dec 9, 2026 · 34 min · 4 open items",
    "preview.progress": "{done} of {total} completed",
    "preview.summary": "Summary",
    "preview.transcript": "Transcript",
    "preview.mindMap": "Mind Map",
    "preview.actionItems": "Action Items",
    "preview.search": "Search the transcript…",
    "preview.speaker": "Speaker",
    "preview.executiveOverview": "Executive overview",
    "preview.keyPoints": "Key discussion points",
    "preview.decisions": "Decisions",
    "preview.actionTitle": "Action items",
  },

  en: {
    "common.appName": "recordcfraft",
    "common.skipToContent": "Skip to content",
    "common.save": "Save",
    "common.cancel": "Cancel",
    "common.delete": "Delete",
    "common.deleting": "Deleting…",
    "common.backToDashboard": "Back to dashboard",
    "common.backToHome": "Back to home page",
    "common.user": "User",
    "common.saved": "Saved",
    "common.copied": "Copied",
    "common.ready": "Ready",
    "common.language": "Language",
    "common.theme": "Theme",
    "common.indonesian": "Bahasa Indonesia",
    "common.english": "English",
    "common.lightMode": "Light Mode",
    "common.darkMode": "Dark Mode",
    "common.lightShort": "Light",
    "common.darkShort": "Dark",
    "common.preferences": "Display preferences",
    "common.showPreferences": "Language and theme preferences",
    "common.closeMenu": "Close menu",
    "common.openMenu": "Open menu",
    "common.backToTop": "Back to top",

    "sidebar.newNote": "New Note",
    "sidebar.notes": "Notes",
    "sidebar.pinned": "Pinned",
    "sidebar.notesList": "Notes list",
    "sidebar.pinNote": "Pin note",
    "sidebar.unpinNote": "Unpin note",
    "sidebar.pinFailed": "Could not update the note pin. Please try again.",
    "sidebar.logout": "Logout",
    "sidebar.profileMenu": "Profile menu",
    "sidebar.accountSettings": "Account Settings",
    "sidebar.empty": "No notes yet. Upload your first recording.",

    "upload.greeting": "Hello {name}, what meeting do you have today?",
    "upload.subtitle":
      "Upload a meeting recording. We create a transcript, summary, mind map, and action items automatically.",
    "upload.dropTitle": "Drag & drop audio meeting here",
    "upload.or": "or",
    "upload.browseFiles": "Browse Files",
    "upload.fromDevice": "from your device",
    "upload.supportedFormats": "Supported Formats",
    "upload.formatsLine": "MP3, WAV, M4A, WEBM, OGG · Max. 50MB",
    "upload.maximumFileSize": "Maximum File Size",
    "upload.fileTooLarge": "File size {size}MB. Maximum 50MB.",
    "upload.unsupportedFormat":
      "Unsupported format. Use MP3, WAV, M4A, WEBM, or OGG.",
    "upload.uploadingAudio": "Uploading Audio",
    "upload.progressLabel": "Upload progress",
    "upload.cancelUpload": "Cancel upload",
    "upload.done": "Done",
    "upload.openingNote": "Opening note…",
    "upload.keepTabOpen": "Do not close this tab.",
    "upload.privacyNote":
      "Recordings are stored privately and only your account can access them.",

    "processing.uploadingAudio": "Uploading Audio",
    "processing.uploadingHint": "File saved",
    "processing.transcribingSpeech": "Transcribing Speech",
    "processing.transcribingHint": "Speaker separation and timestamps",
    "processing.analyzingMeeting": "Analyzing Meeting",
    "processing.analyzingHint": "The language model builds the outputs",
    "processing.generatingSummary": "Generating Summary",
    "processing.processing": "Processing",
    "processing.processingTitle": "Processing your recording",
    "processing.processingHint": "Usually 1–3 minutes for a 30-minute recording.",
    "processing.done": "Done",
    "processing.waiting": "Waiting",
    "processing.failed": "Failed",
    "processing.processingFailed": "Processing Failed",
    "processing.failedFallback":
      "Something went wrong while processing this recording.",
    "processing.tryAgain": "Try Again",
    "processing.retrying": "Trying again…",
    "processing.closeTabHint":
      "You can close this tab. Processing continues and the note appears in the sidebar when it is done.",

    "workspace.summary": "Summary",
    "workspace.transcript": "Transcript",
    "workspace.mindMap": "Mind Map",
    "workspace.actionItems": "Action Items",
    "workspace.sectionLabel": "Note sections",
    "workspace.openActions": "{count} pending",
    "workspace.noteActions": "Note actions",
    "workspace.renameTitle": "Rename title",
    "workspace.deleteNote": "Delete note",
    "workspace.noteTitle": "Note title",
    "workspace.clickToRename": "Click to rename",
    "workspace.mindMapUnavailable": "Mind map is not available.",
    "workspace.noteNotFound": "Note not found",
    "workspace.noteNotFoundHint": "This note may have been deleted.",
    "workspace.noteMetadata": "Note",

    "summary.title": "Summary",
    "summary.executiveOverview": "Executive Overview",
    "summary.keyDiscussionPoints": "Key Discussion Points",
    "summary.decisions": "Decisions",
    "summary.copySummary": "Copy Summary",
    "summary.copied": "Copied",
    "summary.noKeyPoints": "No discussion points were detected.",

    "transcript.speaker": "Speaker",
    "transcript.searchTranscript": "Search Transcript",
    "transcript.searchPlaceholder": "Search the transcript…",
    "transcript.clearSearch": "Clear search",
    "transcript.previousResult": "Previous result",
    "transcript.nextResult": "Next result",
    "transcript.noResultsFound": "No Results Found",
    "transcript.noResultsFor": "Nothing found for “{query}”.",
    "transcript.noResultsHint": "Try another word or check the spelling.",
    "transcript.unavailable": "Transcript is not available.",
    "transcript.playFrom": "Play from {time}",
    "transcript.position": "Position",

    "actions.title": "Action Items",
    "actions.assignee": "Assignee",
    "actions.dueDate": "Due Date",
    "actions.completed": "Completed",
    "actions.pending": "Pending",
    "actions.progress": "Action items progress",
    "actions.progressLabel": "{done} of {total} action items completed",
    "actions.allDone": "All action items are completed.",
    "actions.empty":
      "No specific action items were detected in this recording.",

    "player.play": "Play",
    "player.pause": "Pause",
    "player.playbackSpeed": "Playback Speed",
    "player.audioPosition": "Audio position",
    "player.positionOf": "{current} of {duration}",
    "player.back5": "Back 5 seconds",
    "player.forward5": "Forward 5 seconds",
    "player.audioControls": "Audio controls",

    "mindMap.label": "Mind map, drag to pan",
    "mindMap.collapse": "Collapse {label}",
    "mindMap.expand": "Expand {label}",
    "mindMap.zoomOut": "Zoom out",
    "mindMap.zoomIn": "Zoom in",
    "mindMap.fitToScreen": "Fit to screen",
    "mindMap.expandAll": "Expand all branches",
    "mindMap.dragToPan": "Drag to pan",

    "deleteDialog.title": "Delete note?",
    "deleteDialog.message":
      "The note “{title}” and its audio file will be permanently deleted. This cannot be undone.",

    "status.processing": "Processing",
    "status.processingCompact": "Processing",
    "status.failed": "Failed",
    "status.completed": "Completed",
    "status.uploading": "Uploading",
    "status.transcribing": "Transcribing",
    "status.analyzing": "Analyzing",

    "login.emailLabel": "Email",
    "login.emailPlaceholder": "name@company.com",
    "login.emailStageTitle": "Sign in to your workspace",
    "login.emailStageHint": "Use any email. Any 6-digit code is accepted.",
    "login.sending": "Sending…",
    "login.sendLink": "Send link",
    "login.demoNote":
      "Local demo mode. Data stays in this browser. Enter any email, code 123456, then your name.",
    "login.codeStageTitle": "Enter the code",
    "login.codeStageHint": "Signing in as {email}.",
    "login.changeEmail": "Change email",
    "login.codeLabel": "6-digit code",
    "login.continue": "Continue",
    "login.demoHint": "Demo mode: any code is accepted.",
    "login.resend": "Resend",
    "login.nameStageTitle": "What is your name?",
    "login.nameStageHint": "This name appears in your workspace greeting.",
    "login.nameLabel": "Username",
    "login.namePlaceholder": "For example, Andi",
    "login.nameHint": "It appears as “Hello {name}” on the dashboard.",
    "login.creatingWorkspace": "Creating your workspace…",
    "login.enterWorkspace": "Enter workspace",
    "login.backToCode": "Back to code",
    "login.invalidEmail": "Enter a valid email address.",
    "login.invalidCode": "Enter the 6-digit code.",
    "login.invalidName": "Enter a username with at least 2 characters.",
    "login.loginFailed": "Could not sign in. Please try again.",
    "login.digit": "Digit {index}",

    "dates.justNow": "just now",
    "duration.hoursMinutes": "{hours}h {minutes}m",
    "duration.minutes": "{minutes} min",

    "toast.titleSaved": "Title saved.",
    "toast.summaryCopied": "Summary copied to the clipboard.",
    "toast.pending": "Local demo mode: data stays in this browser.",

    "landing.nav.product": "Product",
    "landing.nav.features": "Features",
    "landing.nav.how": "How it Works",
    "landing.nav.resources": "Resources",
    "landing.nav.signIn": "Sign in",
    "landing.nav.getStarted": "Get Started",
    "landing.primaryNav": "Primary",
    "landing.mobileNav": "Mobile",
    "landing.scrollProgress": "Page scroll progress",

    "landing.hero.eyebrow": "AI meeting notetaker",
    "landing.hero.title": "Every meeting, brought into focus.",
    "landing.hero.subtitle":
      "Turn conversations into clear insights, organized knowledge and actionable next steps.",
    "landing.hero.primary": "Get Started",
    "landing.hero.secondary": "See how it works",
    "landing.hero.speakerId": "Speaker identification",
    "landing.hero.summary": "Executive summary",
    "landing.hero.mindMap": "Interactive mind map",
    "landing.hero.actionItems": "Action items",
    "landing.hero.summaryCard": "Summary ready",
    "landing.hero.summaryCardText":
      "Executive summary, key points and decisions",
    "landing.hero.summaryCardMeta": "Generated 12 seconds after upload",
    "landing.hero.actionsCard": "Action items",
    "landing.hero.actionsCardText":
      "3 tasks assigned with owners and due dates",
    "landing.hero.actionsCardMeta": "Synced to the workspace",

    "landing.product.eyebrow": "The product",
    "landing.product.title": "The meeting ends.",
    "landing.product.titleGold": "The work begins.",
    "landing.product.body1":
      "One upload produces four artefacts. No note taking, no re-listening, no scattered follow-ups — the same workspace holds the transcript, the summary, the map of the discussion and the tasks that came out of it.",
    "landing.product.body2":
      "Everything stays in one place, and every artefact points back to the moment it came from.",
    "landing.product.transcript": "Transcript",
    "landing.product.transcriptText":
      "Every speaker separated, every line timed to the recording.",
    "landing.product.summary": "Executive summary",
    "landing.product.summaryText":
      "An overview, the points that mattered and what was decided.",
    "landing.product.mindMap": "Mind map",
    "landing.product.mindMapText":
      "The conversation as a hierarchy you can open and follow.",
    "landing.product.actions": "Action items",
    "landing.product.actionsText":
      "Tasks with owners and dates, ready to be checked off.",

    "landing.features.eyebrow": "Features",
    "landing.features.title": "Four artefacts, from one recording.",
    "landing.features.note":
      "Each one is generated from the same transcript, so they never disagree with each other.",
    "landing.features.one.title": "Intelligent transcription",
    "landing.features.one.lead":
      "Speaker identification, timestamps and a transcript you can search.",
    "landing.features.one.body":
      "Each voice is labelled, each line is timed and every timestamp moves the audio to that moment. Search the whole conversation and jump straight to the answer.",
    "landing.features.one.point1": "Speaker separation",
    "landing.features.one.point2": "Searchable transcript",
    "landing.features.one.point3": "Click-to-seek timestamps",
    "landing.features.two.title": "Executive summary",
    "landing.features.two.lead":
      "The overview, the important points and the decisions — in one read.",
    "landing.features.two.body":
      "The summary keeps the context of the discussion, the points that carried it and the decisions the room agreed on. Decisions are only listed when the room actually made one.",
    "landing.features.two.point1": "Context in one paragraph",
    "landing.features.two.point2": "Key discussion points",
    "landing.features.two.point3": "Decisions, when there are any",
    "landing.features.three.title": "Interactive mind map",
    "landing.features.three.lead":
      "See how the conversation was structured.",
    "landing.features.three.body":
      "Topics nest under the main subject so you can follow a thread without reading the whole transcript. Open a branch, close it again, zoom out to the whole picture.",
    "landing.features.three.point1": "Nested topics",
    "landing.features.three.point2": "Open and close branches",
    "landing.features.three.point3": "Pan and zoom",
    "landing.features.four.title": "Action items",
    "landing.features.four.lead":
      "Tasks with owners and dates, ready to be checked off.",
    "landing.features.four.body":
      "Every task names who took it and when it is due, when the room said so. Ticking a task updates the count immediately and stays checked in the workspace.",
    "landing.features.four.point1": "Assignee and due date",
    "landing.features.four.point2": "Progress at a glance",
    "landing.features.four.point3": "Instant check-off",
    "landing.features.searchTranscript": "Search the transcript",
    "landing.features.results": "12 results",
    "landing.features.seekHint": "Click a timestamp to move the audio there",
    "landing.features.overview": "Executive overview",
    "landing.features.keyPoints": "Key discussion points",
    "landing.features.decisions": "Decisions",
    "landing.features.openBranch": "Open a branch",

    "landing.workflow.eyebrow": "How it works",
    "landing.workflow.title": "From a file to a finished workspace.",
    "landing.workflow.body":
      "The pipeline runs in stages and the note tells you where it is. If a stage fails, the reason is shown and the run can start again.",
    "landing.workflow.status": "Status follows the backend, not a timer",
    "landing.workflow.one.title": "Upload audio",
    "landing.workflow.one.text":
      "Drop a recording from any meeting tool. MP3, WAV, M4A, WEBM or OGG, up to 50 MB.",
    "landing.workflow.one.meta": "One file, one note",
    "landing.workflow.two.title": "Transcribe speech",
    "landing.workflow.two.text":
      "Voices are separated and every line is timed. The transcript appears as it is written.",
    "landing.workflow.two.meta": "Speakers and timestamps",
    "landing.workflow.three.title": "Analyze meeting",
    "landing.workflow.three.text":
      "The transcript is read for context, decisions and commitments, then checked against a strict schema.",
    "landing.workflow.three.meta": "Summary, map and tasks",
    "landing.workflow.four.title": "Generate workspace",
    "landing.workflow.four.text":
      "The note opens with all four artefacts in place, ready to read, search and check off.",
    "landing.workflow.four.meta": "Nothing left to write",

    "landing.resources.eyebrow": "Resources",
    "landing.resources.title": "Everything you need before the first upload.",
    "landing.resources.one.title": "Getting started",
    "landing.resources.one.tag": "Guide",
    "landing.resources.one.text":
      "Upload a first recording and read the workspace it produces.",
    "landing.resources.two.title": "Recording formats",
    "landing.resources.two.tag": "Reference",
    "landing.resources.two.text":
      "Which files are accepted, how large they can be and what happens with silence.",
    "landing.resources.three.title": "Security and privacy",
    "landing.resources.three.tag": "Reference",
    "landing.resources.three.text":
      "Private audio storage, signed links and data isolation between accounts.",

    "landing.cta.eyebrow": "Start with one recording",
    "landing.cta.title": "Bring every meeting into focus.",
    "landing.cta.body":
      "Sign in with your email. Upload a recording and see the transcript, the summary, the map and the tasks for yourself.",
    "landing.cta.primary": "Get Started",
    "landing.cta.secondary": "Open the workspace",

    "landing.footer.tagline":
      "An AI notetaker for teams who would rather finish the meeting than write it up.",
    "landing.footer.product": "Product",
    "landing.footer.workspace": "Workspace",
    "landing.footer.resources": "Resources",
    "landing.footer.overview": "Overview",
    "landing.footer.signIn": "Sign in",
    "landing.footer.dashboard": "Dashboard",
    "landing.footer.newNote": "New note",
    "landing.footer.gettingStarted": "Getting started",
    "landing.footer.formats": "Recording formats",
    "landing.footer.security": "Security",
    "landing.footer.builtWith": "recordcraft.com",

    "preview.sidebarNew": "+ New note",
    "preview.sidebarNotes": "Notes",
    "preview.ready": "Ready",
    "preview.meta": "Dec 9, 2026 · 34 min · 4 open items",
    "preview.progress": "{done} of {total} completed",
    "preview.summary": "Summary",
    "preview.transcript": "Transcript",
    "preview.mindMap": "Mind Map",
    "preview.actionItems": "Action Items",
    "preview.search": "Search the transcript…",
    "preview.speaker": "Speaker",
    "preview.executiveOverview": "Executive overview",
    "preview.keyPoints": "Key discussion points",
    "preview.decisions": "Decisions",
    "preview.actionTitle": "Action items",
  },
};

const STORAGE_KEY = "rc-locale";
const COOKIE_KEY = "rc_locale";
const listeners = new Set();

export function storedLocale() {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    if (value === "id" || value === "en") return value;
  } catch {}
  return "en";
}

export const locale = { current: storedLocale() };

export function isEnglish() {
  return locale.current === "en";
}

export function fill(template, values = {}) {
  return String(template).replace(/\{(\w+)\}/g, (_, key) =>
    values[key] === undefined ? `{${key}}` : String(values[key]),
  );
}

export function t(key, values) {
  const dict = dictionaries[locale.current] || dictionaries.en;
  const value = dict[key] ?? dictionaries.en[key] ?? key;
  return values ? fill(value, values) : value;
}

export function setLocale(next) {
  if (next !== "id" && next !== "en") return;
  locale.current = next;
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {}
  document.cookie = `${COOKIE_KEY}=${next}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
  document.documentElement.lang = next === "en" ? "en" : "id-ID";
  applyTranslations(document);
  listeners.forEach((fn) => fn(next));
}

export function onLocaleChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** Fill [data-i18n], and [data-i18n-attr] pairs such as "placeholder:key". */
export function applyTranslations(root = document) {
  for (const node of root.querySelectorAll("[data-i18n]")) {
    const key = node.getAttribute("data-i18n");
    if (key) node.textContent = t(key);
  }
  for (const node of root.querySelectorAll("[data-i18n-attr]")) {
    for (const pair of node.getAttribute("data-i18n-attr").split(";")) {
      const [attr, key] = pair.split(":").map((part) => part.trim());
      if (attr && key) node.setAttribute(attr, t(key));
    }
  }
}

const intlLocale = () => (locale.current === "en" ? "en-US" : "id-ID");

export function formatTime(seconds) {
  const total = Math.max(0, Math.floor(Number(seconds) || 0));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function formatDate(input, options = { day: "numeric", month: "short", year: "numeric" }) {
  const date = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat(intlLocale(), options).format(date);
}

export function formatRelative(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  const diff = Date.now() - date.getTime();
  const minutes = Math.round(diff / 60000);
  const rtf = new Intl.RelativeTimeFormat(intlLocale(), { numeric: "auto" });
  if (minutes < 1) return t("dates.justNow");
  if (minutes < 60) return rtf.format(-minutes, "minute");
  const hours = Math.round(minutes / 60);
  if (hours < 24) return rtf.format(-hours, "hour");
  const days = Math.round(hours / 24);
  if (days < 7) return rtf.format(-days, "day");
  return formatDate(date);
}

export function formatDuration(seconds) {
  if (!seconds) return "—";
  const m = Math.floor(seconds / 60);
  const h = Math.floor(m / 60);
  if (h > 0) return fill(t("duration.hoursMinutes"), { hours: h, minutes: m % 60 });
  return fill(t("duration.minutes"), { minutes: m });
}

export function applyInitialLocale() {
  document.documentElement.lang = locale.current === "en" ? "en" : "id-ID";
  applyTranslations(document);
}
