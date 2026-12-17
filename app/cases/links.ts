let pending: URL | undefined;
export function scenarioLink() {
  return new URL(pending?.href ?? window.location.href);
}
export function queueScenario(target: URL) {
  pending = target;
  const timer = window.setTimeout(() => {
    if (location.pathname !== target.pathname || pending !== target) return;
    try {
      window.history.replaceState(null, "", target);
      pending = undefined;
    } catch {
      pending = target;
    }
  }, 180);
  return () => {
    window.clearTimeout(timer);
    if (pending === target) pending = undefined;
  };
}
