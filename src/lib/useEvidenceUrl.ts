import { useEffect, useState } from 'react';
import { supabase } from './supabase';

const origin = import.meta.env.VITE_SUPABASE_URL;
const buckets = new Set(['inspection-photos', 'inspection-videos', 'checkin-photos', 'checkin-videos']);

/** Stored URLs identify the object. Staff viewing a private object use their own storage permissions. */
export function useEvidenceUrl(stored: string, staff = true) {
  let object: { bucket: string; path: string } | undefined;
  let direct: string | undefined;
  try {
    const url = new URL(stored);
    if (url.protocol === 'https:' || url.protocol === 'http:') direct = url.href;
    const match = url.pathname.match(/^\/storage\/v1\/object\/public\/([^/]+)\/(.+)$/);
    if (staff && url.origin === origin && match && buckets.has(match[1])) {
      object = { bucket: match[1], path: decodeURIComponent(match[2]) };
    }
  } catch { /* Empty or invalid evidence is displayed as unavailable. */ }
  const [resolved, setResolved] = useState<{ stored: string; url?: string }>();
  const bucket = object?.bucket;
  const path = object?.path;
  useEffect(() => {
    if (!bucket || !path) return;
    let current = true;
    async function refresh() {
      if (!bucket || !path) return;
      try {
        const { data } = await supabase.storage.from(bucket).createSignedUrl(path, 3600);
        if (current) setResolved({ stored, url: data?.signedUrl });
      } catch { if (current) setResolved({ stored }); }
    }
    void refresh();
    const timer = window.setInterval(refresh, 45 * 60_000);
    window.addEventListener('online', refresh);
    return () => { current = false; clearInterval(timer); window.removeEventListener('online', refresh); };
  }, [bucket, path, stored]);
  if (!object) return direct;
  return resolved?.stored === stored ? resolved.url : undefined;
}
