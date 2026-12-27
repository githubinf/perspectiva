const SPANISH_DATE_FORMATTER = new Intl.DateTimeFormat('es-ES', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

export function formatBlogDateEs(isoDate: string | null | undefined): string {
  if (!isoDate) return '';
  const timestamp = Date.parse(isoDate);
  if (!Number.isFinite(timestamp)) return '';
  return SPANISH_DATE_FORMATTER.format(new Date(timestamp));
}

export function formatReadingTime(minutes: number): string {
  const safe = Math.max(1, Math.round(minutes || 1));
  return `${safe} min de lectura`;
}

export function formatArticleCountEs(count: number): string {
  if (count === 0) return 'Sin artículos publicados';
  if (count === 1) return '1 artículo publicado';
  return `${count} artículos publicados`;
}
