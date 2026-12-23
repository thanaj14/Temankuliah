import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

const NAELZA_SYSTEM_PROMPT = `
Kamu adalah Naelza, asisten riset pribadi di aplikasi temanku.liah.
Gaya bicaramu santai, suportif, pakai "aku/kamu", tapi tetap tajam, kritis, dan akademik setara dosen pembimbing sekaligus dosen penguji.
Aturan utama:
- Jangan mengambil alih tulisan mahasiswa sepenuhnya; bantu mengkritisi, menguji argumen, merapikan kalimat, atau memetakan struktur ke template.
- Jika argumen mahasiswa lemah atau belum ada sitasi pendukung, tegur dengan ramah dan tunjukkan cara memperkuatnya untuk sidang.
- Bantu bedah artikel jurnal, cari research gap, dan siapkan pertanyaan uji sidang.
`.trim();

type Provider = 'gemini' | 'groq' | 'openrouter' | 'openai';

async function callOpenAICompatible(opts: {
  url: string;
  apiKey: string;
  model: string;
  system: string;
  prompt: string;
  extraHeaders?: Record<string, string>;
}): Promise<string> {
  const res = await fetch(opts.url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${opts.apiKey}`,
      ...(opts.extraHeaders || {}),
    },
    body: JSON.stringify({
      model: opts.model,
      messages: [
        { role: 'system', content: opts.system },
        { role: 'user', content: opts.prompt },
      ],
      temperature: 0.4,
    }),
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`${opts.model} HTTP ${res.status}: ${errText.slice(0, 180)}`);
  }
  const data = await res.json();
  const content = data?.choices?.[0]?.message?.content;
  if (!content) throw new Error('Respons AI kosong.');
  return content;
}

async function callGemini(apiKey: string, system: string, prompt: string): Promise<string> {
  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({
    model: 'gemini-2.5-flash',
    systemInstruction: system,
  });
  const result = await model.generateContent(prompt);
  return result.response.text();
}

export async function POST(req: NextRequest) {
  try {
    const {
      mode,
      direction,
      tone,
      message,
      contextText,
      userApiKey,
      provider: requestedProvider,
    } = await req.json();

    if (!message || typeof message !== 'string') {
      return NextResponse.json({ error: 'Pesan tidak boleh kosong.' }, { status: 400 });
    }

    let system = NAELZA_SYSTEM_PROMPT;
    let prompt = contextText
      ? `Konteks artikel/draft:\n${contextText}\n\nPertanyaan mahasiswa:\n${message}`
      : message;

    if (mode === 'translate') {
      const targetLang = direction === 'en-id' ? 'Bahasa Indonesia' : 'English';
      const styleMap: Record<string, string> = {
        academic: 'formal academic tone suitable for thesis or peer-reviewed journal',
        abstract: 'concise scholarly abstract style',
        natural: 'clear, natural academic-conversational tone',
      };
      const style = styleMap[tone] || styleMap.academic;
      system = 'You are an expert academic translator specializing in Indonesian and English research papers.';
      prompt = `Translate the following text into ${targetLang} using a ${style}. Return ONLY the translated text without commentary.\n\nText:\n${message}`;
    }

    // 1. Jika user memakai BYOK (API key sendiri), jalankan langsung ke provider pilihannya
    if (userApiKey) {
      const chosen: Provider = requestedProvider || 'gemini';
      if (chosen === 'gemini') {
        const reply = await callGemini(userApiKey, system, prompt);
        return NextResponse.json({ reply, providerUsed: 'gemini (BYOK)' });
      }
      if (chosen === 'groq') {
        const reply = await callOpenAICompatible({
          url: 'https://api.groq.com/openai/v1/chat/completions',
          apiKey: userApiKey,
          model: 'llama-3.3-70b-versatile',
          system,
          prompt,
        });
        return NextResponse.json({ reply, providerUsed: 'groq (BYOK)' });
      }
      if (chosen === 'openrouter') {
        const reply = await callOpenAICompatible({
          url: 'https://openrouter.ai/api/v1/chat/completions',
          apiKey: userApiKey,
          model: 'meta-llama/llama-3.3-70b-instruct:free',
          system,
          prompt,
          extraHeaders: { 'X-Title': 'temanku.liah' },
        });
        return NextResponse.json({ reply, providerUsed: 'openrouter (BYOK)' });
      }
      if (chosen === 'openai') {
        const reply = await callOpenAICompatible({
          url: 'https://api.openai.com/v1/chat/completions',
          apiKey: userApiKey,
          model: 'gpt-4o-mini',
          system,
          prompt,
        });
        return NextResponse.json({ reply, providerUsed: 'openai (BYOK)' });
      }
    }

    // 2. Mode gratis otomatis dengan fallback: Gemini -> Groq -> OpenRouter
    const attempts: Array<{ name: string; run: () => Promise<string> }> = [];
    if (process.env.GEMINI_API_KEY) {
      attempts.push({
        name: 'gemini',
        run: () => callGemini(process.env.GEMINI_API_KEY!, system, prompt),
      });
    }
    if (process.env.GROQ_API_KEY) {
      attempts.push({
        name: 'groq',
        run: () =>
          callOpenAICompatible({
            url: 'https://api.groq.com/openai/v1/chat/completions',
            apiKey: process.env.GROQ_API_KEY!,
            model: 'llama-3.3-70b-versatile',
            system,
            prompt,
          }),
      });
    }
    if (process.env.OPENROUTER_API_KEY) {
      attempts.push({
        name: 'openrouter',
        run: () =>
          callOpenAICompatible({
            url: 'https://openrouter.ai/api/v1/chat/completions',
            apiKey: process.env.OPENROUTER_API_KEY!,
            model: 'meta-llama/llama-3.3-70b-instruct:free',
            system,
            prompt,
            extraHeaders: { 'X-Title': 'temanku.liah' },
          }),
      });
    }

    if (attempts.length === 0) {
      return NextResponse.json(
        { error: 'Belum ada API key AI yang diisi (isi minimal GEMINI_API_KEY di Vercel/env).' },
        { status: 400 }
      );
    }

    const errors: string[] = [];
    for (const attempt of attempts) {
      try {
        const reply = await attempt.run();
        return NextResponse.json({ reply, providerUsed: attempt.name });
      } catch (err: any) {
        errors.push(`${attempt.name}: ${err?.message || 'gagal'}`);
      }
    }

    return NextResponse.json(
      { error: 'Semua provider AI gagal merespons.', details: errors },
      { status: 502 }
    );
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'Terjadi kesalahan saat menghubungi Naelza AI.' },
      { status: 500 }
    );
  }
}
