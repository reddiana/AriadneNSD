/**
 * The version of `@ariadne-nsd/core` itself (ADR-0064). Each of core, editor and fonts has its own
 * version; this one rises only when core's bundled source changes. The shells show it next to
 * their own and the editor's in Help › About. A test keeps it in step with core's `package.json`.
 */
export const coreVersion = '0.10.1';
