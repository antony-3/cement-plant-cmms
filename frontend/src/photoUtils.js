import { supabase } from './supabaseClient';

export function parsePhotoUrls(raw) {
  if (!raw || typeof raw !== 'string') return [];
  const trimmed = raw.trim();
  if (!trimmed) return [];
  if (trimmed.startsWith('[')) {
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return parsed.map((u) => String(u).trim()).filter(Boolean);
      }
    } catch {
      return [trimmed];
    }
  }
  return [trimmed];
}

export function serializePhotoUrls(urls) {
  const clean = (urls || []).map((u) => String(u).trim()).filter(Boolean);
  if (clean.length === 0) return null;
  if (clean.length === 1) return clean[0];
  return JSON.stringify(clean);
}

export async function uploadPhotos(files) {
  const urls = [];
  const list = Array.from(files || []);
  for (let i = 0; i < list.length; i += 1) {
    const file = list[i];
    const fileExt = (file.name.split('.').pop() || 'jpg').toLowerCase();
    const fileName = `${Date.now()}-${i}-${Math.random().toString(36).substring(2, 8)}.${fileExt}`;
    const { error } = await supabase.storage
      .from('breakdown-photos')
      .upload(fileName, file);
    if (error) throw error;
    const { data } = supabase.storage
      .from('breakdown-photos')
      .getPublicUrl(fileName);
    urls.push(data.publicUrl);
  }
  return urls;
}
