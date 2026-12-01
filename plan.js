/* A MAN · public default plan: intentionally empty.
   Your personal themes and goals are NOT stored in this code. They are loaded on your phone
   from a private setup block (Export → Update plan), and live only on the device. */
(function (root) {
  const PLAN = { version: 1, themes: [], items: [], longTerm: {}, backlog: [], firstBoss: null };
  if (typeof module !== 'undefined') module.exports = PLAN; else root.DEFAULT_PLAN = PLAN;
})(this);
