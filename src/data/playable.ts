/**
 * Direct-play resolution for embeddable streaming sources.
 *
 * Today the only authorized sources with genuinely playable in-browser video
 * files are Internet Archive public-domain films. Their public metadata API
 * lists the real files on an item — nothing here invents a URL: if the API
 * returns no MP4, direct playback is reported unavailable and the caller
 * falls back to the provider's own embed/page.
 */
import type { StreamingSource } from './streaming';

export interface DirectPlay {
  kind: 'file';
  videoUrl: string;
  embedUrl: string;
}

interface IaMetadataResponse {
  files?: { name: string; format?: string }[];
  metadata?: { title?: string };
}

const isIaSource = (source: StreamingSource) =>
  source.sourceUrl.includes('archive.org/details/');

const iaEmbedUrl = (sourceUrl: string) =>
  sourceUrl.replace('/details/', '/embed/');

/** Resolve an embeddable source to a direct playable video file, or null. */
export async function resolveDirectPlay(
  source: StreamingSource,
  signal?: AbortSignal,
): Promise<DirectPlay | null> {
  if (!source.embeddable) return null;

  if (isIaSource(source)) {
    const identifier = source.sourceUrl.split('/details/')[1]?.split('/')[0];
    if (!identifier) return null;
    try {
      const res = await fetch(`https://archive.org/metadata/${encodeURIComponent(identifier)}`, {
        signal,
      });
      if (!res.ok) return null;
      const data = (await res.json()) as IaMetadataResponse;
      const mp4 = (data.files ?? []).find(
        (f) => f.name.toLowerCase().endsWith('.mp4'),
      );
      if (!mp4) return null;
      return {
        kind: 'file',
        videoUrl: `https://archive.org/download/${encodeURIComponent(identifier)}/${encodeURIComponent(mp4.name)}`,
        embedUrl: iaEmbedUrl(source.sourceUrl),
      };
    } catch {
      return null;
    }
  }

  return null;
}
