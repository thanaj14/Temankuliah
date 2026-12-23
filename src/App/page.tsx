export default function HomePage() {
  return (
    <main style={{ fontFamily: 'Inter, system-ui, sans-serif', padding: 32, maxWidth: 720, margin: '0 auto' }}>
      <h1>temanku.liah — Starter Project</h1>
      <p>Semua modul koneksi (Supabase Auth + Google Drive, OpenAlex API, Naelza AI Gemini, dan skema SQL) sudah terpasang.</p>
      <p>
        <a href="/demo-temanku-liah.html" style={{ display: 'inline-block', padding: '10px 18px', background: '#6BBF9E', color: '#fff', borderRadius: 10, textDecoration: 'none', fontWeight: 600 }}>
          Buka UI Lengkap temanku.liah →
        </a>
      </p>
      <p style={{ marginTop: 20, fontSize: 14, color: '#475569' }}>
        Baca file <code>README.md</code> untuk memasukkan 3 kunci akun pribadimu (Supabase URL/Key, Google OAuth Client ID, dan Gemini API Key).
      </p>
    </main>
  );
}
