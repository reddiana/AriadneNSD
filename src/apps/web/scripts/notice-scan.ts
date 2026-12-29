// Reads which level every notice has, from the source text (bureau/test-diagnosis.md N1).
import ts from 'typescript';

/** The functions that tell a notice. A refusal is always a `reason`. */
const tellers = new Set(['notify', 'notifyMessage', 'refuse']);

/** The level of a kind of notice (03-editor 2.7), written out here to check the source with. */
const levels: Record<string, string> = { reason: 'warn', notice: 'info', warning: 'warn' };

/** What a warning is about (`WarningTopic`): the session's `notify` takes it as its second argument. */
const topics = new Set(['save', 'drawing', 'changedOutside', 'otherTab', 'condition']);

/** The level a message key says with its first part, or `null` for an expression. */
const levelOfKey = (what: string): string | null =>
  /^`?(reason|notice|warning)\.(?!\w+\))/
    .exec(what)
    ?.slice(1)
    .map((kind) => levels[kind] ?? null)[0] ?? null;

/** Functions whose first argument (second for `shellMessage`) is a message key. */
const translations: Record<string, number> = { message: 0, text: 0, shellMessage: 1 };

const calleeName = (callee: ts.Expression): string | null => {
  if (ts.isIdentifier(callee)) return callee.text;
  if (ts.isPropertyAccessExpression(callee)) return callee.name.text;
  return null;
};

/**
 * One line `message -> level` for each notice call of a file. The level comes from the kind the
 * call gives, else from the first part of the key. A literal key stands alone; a
 * computed message is written as its source expression with the file. A conditional message gives
 * one line for each branch. A default of a `kind` parameter is a line of its own.
 */
export function scanNotices(fileName: string, sourceText: string): string[] {
  const source = ts.createSourceFile(fileName, sourceText, ts.ScriptTarget.Latest, true);
  const lines: string[] = [];
  const flat = (node: ts.Node): string => node.getText(source).replace(/\s+/g, ' ');

  // `const x = …` with a name used once in the file: the message is what it holds.
  const constants = new Map<string, ts.Expression | null>();
  const collect = (node: ts.Node): void => {
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name)) {
      const name = node.name.text;
      constants.set(name, constants.has(name) ? null : (node.initializer ?? null));
    }
    ts.forEachChild(node, collect);
  };
  collect(source);

  /** The keys named in an expression; empty when it cannot be told. */
  const keys = (node: ts.Expression): string[] => {
    if (ts.isStringLiteralLike(node)) return [node.text];
    if (ts.isParenthesizedExpression(node)) return keys(node.expression);
    if (ts.isConditionalExpression(node)) {
      const branches = [node.whenTrue, node.whenFalse];
      return branches
        .filter((branch) => branch.kind !== ts.SyntaxKind.NullKeyword)
        .flatMap(orSource);
    }
    if (ts.isIdentifier(node)) {
      const value = constants.get(node.text);
      return value ? keys(value) : [];
    }
    if (ts.isObjectLiteralExpression(node)) {
      const key = node.properties.find(
        (property) => ts.isPropertyAssignment(property) && flat(property.name) === 'key',
      );
      return key && ts.isPropertyAssignment(key) ? keys(key.initializer) : [];
    }
    if (ts.isCallExpression(node)) {
      const at = translations[calleeName(node.expression) ?? ''];
      const argument = at === undefined ? undefined : node.arguments[at];
      return argument ? orSource(argument) : [];
    }
    // A key made from a prefix (`notice.x.${kind}`) stays as written; a sentence joined from
    // translated parts gives the keys of the parts.
    if (ts.isTemplateExpression(node) && !node.head.text.includes('.')) {
      return node.templateSpans.flatMap((span) => keys(span.expression));
    }
    return [];
  };
  const orSource = (node: ts.Expression): string[] => {
    const found = keys(node);
    return found.length > 0 ? found : [`${flat(node)} (${fileName})`];
  };

  const visit = (node: ts.Node): void => {
    if (ts.isCallExpression(node)) {
      const name = calleeName(node.expression);
      const isShow =
        (name === 'show' || name === 'tell') &&
        ts.isPropertyAccessExpression(node.expression) &&
        /(^|\.)notices$/.test(flat(node.expression.expression));
      const [message, second] = node.arguments;
      if (message && name !== null && (isShow || tellers.has(name))) {
        // The second argument of `notices.show` is the values of the message, not a kind.
        const isTopic = second && ts.isStringLiteralLike(second) && topics.has(second.text);
        const kind = name === 'show' || isTopic ? undefined : second;
        let given = name === 'refuse' ? 'warn' : null;
        if (kind) {
          if (ts.isStringLiteralLike(kind))
            given = levels[kind.text] ?? `unknown kind ${kind.text}`;
          // A wrapper that passes its own `kind` on.
          else if (ts.isIdentifier(kind)) given = 'passed on';
          else given = flat(kind);
        }
        for (const what of orSource(message)) {
          lines.push(`${what} -> ${given ?? levelOfKey(what) ?? 'by its key'}`);
        }
      }
    }
    if (ts.isParameter(node) && flat(node.name) === 'kind' && node.initializer) {
      const owner = ts.isArrowFunction(node.parent) ? node.parent.parent : node.parent;
      const name = 'name' in owner && owner.name ? flat(owner.name as ts.Node) : '?';
      lines.push(`default kind of ${name} (${fileName}) -> ${flat(node.initializer)}`);
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return lines;
}

/** The lines of many files, sorted, each once: a key with two levels keeps two lines. */
export const noticeTable = (files: Iterable<readonly [string, string]>): string[] =>
  [...new Set([...files].flatMap(([name, text]) => scanNotices(name, text)))].sort();
