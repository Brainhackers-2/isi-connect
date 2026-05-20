// Shim vide pour @opentelemetry/api — incompatible avec Hermes (dynamic import)
module.exports = {
  trace: { getTracer: () => ({ startActiveSpan: (_, fn) => fn({ end: () => {} }), startSpan: () => ({ end: () => {}, setAttribute: () => {}, setStatus: () => {}, recordException: () => {} }) }) },
  context: { with: (_, fn) => fn(), active: () => ({}) },
  propagation: { extract: (_, c) => c, inject: () => {} },
  SpanStatusCode: { OK: 1, ERROR: 2, UNSET: 0 },
  SpanKind: { INTERNAL: 0, CLIENT: 2 },
};
