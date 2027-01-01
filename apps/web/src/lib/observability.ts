import { onLCP, onINP, onCLS, type Metric } from "web-vitals";
const dsn = import.meta.env.VITE_SENTRY_DSN;
export function startMonitoring() {
  const sentry =
    dsn && import.meta.env.PROD
      ? import("@sentry/react").then((Sentry) => {
          Sentry.init({
            dsn,
            integrations: [Sentry.browserTracingIntegration()],
            tracesSampleRate: 0.1,
            tracePropagationTargets: [],
            dataCollection: {
              userInfo: false,
              cookies: false,
              httpHeaders: false,
              urlQueryParams: false,
            },
            beforeBreadcrumb: () => null,
            beforeSend: (event) => {
              delete event.request;
              delete event.user;
              return event;
            },
            beforeSendTransaction: (event) => {
              delete event.request;
              delete event.user;
              event.spans = event.spans?.filter(
                (s) =>
                  !s.op?.startsWith("http") && !s.op?.startsWith("resource"),
              );
              return event;
            },
          });
          return Sentry;
        })
      : null;
  function track({ name, value }: Metric) {
    const unit = name === "CLS" ? "none" : "millisecond";
    performance.mark("lab06:" + name, { detail: { value, unit } });
    void sentry?.then((s) =>
      s.metrics.distribution("lab06." + name.toLowerCase(), value, { unit }),
    );
  }
  onLCP(track);
  onINP(track, { reportAllChanges: true });
  onCLS(track, { reportAllChanges: true });
}
