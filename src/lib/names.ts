/** Splits a full name into first and last parts for display ("Ada Lovelace" -> Ada, Lovelace). */
export function splitName(name: string | null | undefined): { firstName: string; lastName: string } {
  const parts = (name ?? '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { firstName: '', lastName: '' };
  return { firstName: parts[0], lastName: parts.length > 1 ? parts[parts.length - 1] : '' };
}
