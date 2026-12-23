// Pencarian artikel jurnal 100% GRATIS & LEGAL (pengganti resmi Google Scholar API)
export interface OpenAlexPaper {
  id: string;
  title: string;
  authors: string[];
  year: number | null;
  venue: string;
  doi: string | null;
  openAccessUrl: string | null;
}

export async function searchPapersOpenAlex(
  query: string,
  yearMin?: number,
  yearMax?: number,
  limit = 10
): Promise<OpenAlexPaper[]> {
  const params = new URLSearchParams({
    search: query,
    'per-page': String(limit),
  });
  if (yearMin && yearMax) {
    params.set('filter', `publication_year:${yearMin}-${yearMax}`);
  } else if (yearMin) {
    params.set('filter', `publication_year:>=${yearMin}`);
  }

  const res = await fetch(`https://api.openalex.org/works?${params.toString()}`);
  if (!res.ok) throw new Error('Gagal menghubungi OpenAlex API');
  const data = await res.json();

  return (data.results || []).map((w: any) => ({
    id: w.id,
    title: w.title || 'Tanpa judul',
    authors: (w.authorships || []).map((a: any) => a.author?.display_name).filter(Boolean).slice(0, 5),
    year: w.publication_year || null,
    venue: w.primary_location?.source?.display_name || 'Jurnal / Konferensi',
    doi: w.doi ? w.doi.replace('https://doi.org/', '') : null,
    openAccessUrl: w.open_access?.oa_url || null,
  }));
}
