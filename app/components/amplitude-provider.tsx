'use client';

import { useEffect } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import * as amplitude from '@amplitude/analytics-browser';
import FingerprintJS from '@fingerprintjs/fingerprintjs';

const API_KEY = process.env.NEXT_PUBLIC_AMPLITUDE_API_KEY ?? '';

let initialized = false;

async function init() {
  if (initialized || !API_KEY) return;
  initialized = true;

  const { sessionReplayPlugin } = await import('@amplitude/plugin-session-replay-browser');
  amplitude.add(sessionReplayPlugin({ sampleRate: 1 }));

  amplitude.init(API_KEY, {
    autocapture: {
      sessions: true,
      pageViews: false, // manual below so we capture after fingerprint
      formInteractions: true,
      fileDownloads: true,
    },
  });

  const fp = await FingerprintJS.load();
  const result = await fp.get();

  const identityEvent = new amplitude.Identify();
  identityEvent.setOnce('fingerprint_id', result.visitorId);
  amplitude.identify(identityEvent);
}

export function AmplitudeProvider() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    init();
  }, []);

  useEffect(() => {
    if (!API_KEY) return;
    const search = searchParams?.toString() ?? '';
    amplitude.track('Page Viewed', {
      path: pathname,
      search,
      url: pathname + (search ? `?${search}` : ''),
    });
  }, [pathname, searchParams]);

  return null;
}
