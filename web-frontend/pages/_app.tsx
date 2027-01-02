import Head from 'next/head';
import type { AppProps } from 'next/app';
import { useEffect, useRef } from 'react';
import { useRouter } from 'next/router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import RouteAuthGate from '@/components/auth/RouteAuthGate';
import AppErrorBoundary from '@/components/layout/AppErrorBoundary';
import Layout from '@/components/layout/Layout';
import { CameoLayer } from '@/components/cast/CameoLayer';
import { AppAuthProvider, useAppSession } from '@/lib/app-auth';
import { listenForNativePushActions } from '@/lib/native-push';
import apiService from '@/services/api';
import { setGoldIdentity } from '@/lib/gold';
import {
  accountScopeKey,
  consumeResumeSuppression,
  suppressResumeRedirectOnce,
  syncAccountScope,
} from '@/lib/pilot-resilience';
import { resolveLaunchResumeHref } from '@/lib/journey-resume';
import { leJourOn } from '@/lib/launch-flags';
import { installKeyboardFocusGuard, installKeyboardInsets } from '@/lib/journey-lifecycle';
import { isNativePlatform } from '@/lib/native-platform';
import { initObservability, isSignedInForObservability, setObservabilityUser } from '@/lib/observability';
import { newErrorEventId } from '@/lib/app-errors';
import '@/styles/globals.css';
// Atelier V2 design system (WP-01). Next only permits a global stylesheet to be
// imported from _app, so it is loaded here rather than from the components that
// use it. Everything in the file is scoped under `.av2` or is an @font-face, so
// a page that never renders <AtelierV2Root> is unaffected by its presence.
import '@/styles/atelier-v2.css';
import '@/styles/grammar-pilot.css';
import '@/styles/atelier-v2-voices.css';
import '@/styles/day-session.css';
// WP-116: the drawn cast's motion (idle loops, blinks), all stoppable by reduced motion.
import '@/styles/cast-rig.css';
// Les apparitions: the cast walking in on the app (components/cast/CameoLayer).
import '@/styles/cameo.css';
// La troupe vivante: the jointed cast acting (components/cast/vivant), all stoppable by reduced motion.
import '@/styles/cast-vivant.css';
// Le jour: the daily session on a stage (/jour)
import '@/styles/jour.css';
import '@/styles/jour-quartier.css';
import '@/styles/film.css';
import '@/styles/premiers.css';
import '@/styles/rarete.css';
import '@/styles/clavier.css';
import '@/styles/salle.css';
import '@/styles/cabinet.css';
// WP-119: La Revue de Romy (components/revue), scoped under `.av2`.
import '@/styles/revue.css';
import '@/styles/revue-comptoir.css';
import '@/styles/revue-fil.css';
import '@/styles/revue-rubriques.css';
import '@/styles/revue-papier.css';
import '@/styles/revue-rdv.css';
// «Papier · la voix» (components/revue/voix), scoped under `.av2`.
import '@/styles/revue-voix.css';
// WP-120: La Carte (components/carte), scoped under `.av2`.
import '@/styles/carte.css';
// WP-122 B: Le Correcteur (components/correcteur), scoped under `.av2`.
import '@/styles/correcteur.css';
// WP-122 A: La Radio (components/radio), scoped under `.av2`.
import '@/styles/radio.css';
// Les appels (pages/appel.tsx, components/appels), scoped under `.av2`.
import '@/styles/appels.css';

/**
 * The silent crash reporter (WP-73), shared by the window listeners and the
 * error boundary. Each report carries an event id; the boundary prints the same
 * id, so a learner's «Référence» finds the report. Reports within five seconds
 * of each other are one incident: they are not sent again and share its id.
 */
let lastCrash: { id: string; at: number } | null = null;

function reportClientCrash(message: string, stack?: string): string {
  const now = Date.now();
  if (lastCrash && now - lastCrash.at < 5000) return lastCrash.id;
  const eventId = newErrorEventId();
  lastCrash = { id: eventId, at: now };
  const body = {
    message: (message || 'Unhandled client error').slice(0, 1000),
    stack: stack?.slice(0, 8000),
    route: window.location.pathname,
    source: isNativePlatform() ? 'capacitor' : 'web',
    event_id: eventId,
  };
  // WP-73: before sign-in (onboarding, placement, sign-in itself) the authed
  // intake would answer 401, so those crashes go to the signed-out door.
  const request = isSignedInForObservability()
    ? apiService.recordClientError(body)
    : apiService.post('/analytics/client-error/anonymous', body, {
      skipAuth: true,
      suppressGlobalError: true,
    } as Parameters<typeof apiService.post>[2]);
  void request.catch(() => undefined);
  return eventId;
}

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 3,
      staleTime: 5 * 60 * 1000, // 5 minutes
      refetchOnWindowFocus: false,
    },
  },
});

/**
 * Root lifecycle for interruption recovery (WP-10).
 *
 * Sits inside `AppAuthProvider` because it needs the signed-in identity, and
 * above every page because both of its jobs outlive a route:
 *
 *   * **Account scope.** Sign-out already sweeps the `pilot:` caches. This
 *     covers the cases where no sign-out ever runs — a cold start holding a
 *     restored token for a different learner, a native reinstall from backup, a
 *     session swapped underneath a suspended app. The first render after the
 *     identity changes clears the previous learner's caches, so a second
 *     account can never be shown the first one's scene, draft or progress.
 *   * **Software keyboard.** Publishes `--app-keyboard-inset` and keeps the
 *     focused field *and* its primary action above the keyboard. Generic:
 *     it keys off focus and document order, not off any renderer's markup.
 */
function AppLifecycle() {
  const session = useAppSession();
  const identity = session.data?.user?.id || session.data?.user?.email || '';

  useEffect(() => {
    if (session.status === 'loading') return;
    syncAccountScope(accountScopeKey(identity));
    // O-2: another learner (or none) never sees the previous one's gold.
    setGoldIdentity(identity);
  }, [identity, session.status]);

  // WP-73: error tracking knows the learner by id only, and crash reports
  // choose the signed-out intake while there is no session.
  const userId = session.data?.user?.id || '';
  useEffect(() => {
    if (session.status === 'loading') return;
    setObservabilityUser(userId || null);
  }, [userId, session.status]);

  useEffect(() => installKeyboardInsets(), []);
  useEffect(() => installKeyboardFocusGuard(), []);

  return null;
}

export default function App({
  Component,
  pageProps: { session, ...pageProps },
}: AppProps) {
  const router = useRouter();

  useEffect(() => {
    document.querySelectorAll('[data-next-hide-fouc]').forEach((element) => element.remove());
  }, []);

  useEffect(() => {
    let removeListener: (() => Promise<void>) | null = null;
    let active = true;
    listenForNativePushActions((route, data) => {
      // A tapped notification is an explicit destination; the resume redirect
      // below is a guess. Claim the next navigation so the guess cannot win.
      // Nothing is discarded by going there: an unsent draft lives in the
      // account-scoped recovery cache, keyed by journey and step, so it is
      // still waiting when the learner comes back.
      suppressResumeRedirectOnce();
      void apiService.recordNotificationTap({
        route,
        kind: typeof data.kind === 'string' ? data.kind : undefined,
        notification_id: typeof data.notification_id === 'string' ? data.notification_id : undefined,
      }).catch(() => undefined).finally(() => {
        void router.push(route);
      });
    })
      .then((remove) => {
        if (!active && remove) void remove();
        else removeListener = remove;
      })
      .catch((error) => {
        console.warn('Native push action listener could not start.', error);
      });
    return () => {
      active = false;
      if (removeListener) void removeListener();
    };
  }, [router]);

  // The resume guess is taken once per app launch, at the first ready route,
  // and never again: a later in-app navigation (the Home tab, a link into
  // Réglages) is always the learner's own choice.
  const launchResumeDecidedRef = useRef(false);
  useEffect(() => {
    if (!router.isReady || launchResumeDecidedRef.current) return;
    launchResumeDecidedRef.current = true;
    if (!isNativePlatform()) return;
    // A deep link that just claimed this navigation outranks the stored guess.
    if (consumeResumeSuppression()) return;
    // WP-20 (WP-19 defect D-1): an open V2 journey outranks the stored legacy
    // practice session, which is what used to win here and land a cold start in
    // the wrong Séance. `resolveLaunchResumeHref` only answers for a bare launch
    // on `/` or `/atelier`, read from the real URL (a static host that falls
    // back to index.html reports `/` for a load of `/settings`), so a direct
    // visit to Réglages, the Dossier or the Cahier is never taken over.
    // Where the app opens in Le jour, an older session left open does not take the launch.
    if (leJourOn()) return;
    const launchUrl = `${window.location.pathname}${window.location.search}`;
    const href = resolveLaunchResumeHref(launchUrl);
    if (href && href !== router.asPath) void router.replace(href);
  }, [router]);

  useEffect(() => {
    // WP-73: Sentry loads lazily and only when NEXT_PUBLIC_SENTRY_DSN is set.
    void initObservability();
  }, []);

  useEffect(() => {
    const onError = (event: ErrorEvent) => { reportClientCrash(event.message || 'Unhandled client error', event.error?.stack); };
    const onRejection = (event: PromiseRejectionEvent) => {
      const reason = event.reason;
      reportClientCrash(reason instanceof Error ? reason.message : String(reason), reason instanceof Error ? reason.stack : undefined);
    };
    window.addEventListener('error', onError);
    window.addEventListener('unhandledrejection', onRejection);
    return () => {
      window.removeEventListener('error', onError);
      window.removeEventListener('unhandledrejection', onRejection);
    };
  }, []);

  return (
    <AppAuthProvider session={session}>
      <AppLifecycle />
      <QueryClientProvider client={queryClient}>
        <Head>
          <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
          <meta name="apple-mobile-web-app-capable" content="yes" />
          <meta name="apple-mobile-web-app-title" content="Atelier" />
          <meta name="apple-mobile-web-app-status-bar-style" content="default" />
          <link rel="manifest" href="/manifest.webmanifest" />
          <link rel="apple-touch-icon" href="/icons/atelier-mark.svg" />
        </Head>
        <AppErrorBoundary report={reportClientCrash} resetKey={router.asPath}>
          <Layout>
            <RouteAuthGate>
              <Component {...pageProps} />
            </RouteAuthGate>
          </Layout>
        </AppErrorBoundary>
        <CameoLayer />
      </QueryClientProvider>
    </AppAuthProvider>
  );
}
