import type { ComponentProps } from 'react';
import { useEvidenceUrl } from '../../lib/useEvidenceUrl';

function useMediaSource(source: string | undefined) {
  return useEvidenceUrl(source ?? '', !window.location.pathname.startsWith('/report/'));
}

export function EvidenceImage({src, ...props}: ComponentProps<'img'>) {
  return <img {...props} src={useMediaSource(src)} />;
}

export function EvidenceVideo({src, ...props}: ComponentProps<'video'>) {
  return <video {...props} src={useMediaSource(src)} />;
}

export function EvidenceLink({href, ...props}: ComponentProps<'a'>) {
  return <a {...props} href={useMediaSource(href)} />;
}
