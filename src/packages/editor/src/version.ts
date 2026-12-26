/**
 * The version of `@ariadne-nsd/editor` itself (ADR-0064). It rises only when the editor's bundled
 * source changes, not when core's does. Help › About shows it next to the shell's and core's. A
 * test keeps it in step with the editor's `package.json`.
 */
export const editorVersion = '0.13.11';
