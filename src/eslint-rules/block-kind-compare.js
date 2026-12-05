// Keeps the block kind table's boundary (ADR-0055) with type information: outside the table, the
// drawing and the format modules, code compares a block's kind only with a kind that has a
// feature of its own, one kind at a time. A kind whose feature lives in a few files is compared
// in those files only (ADR-0060): elsewhere what it differs in is read from the table. A layout
// node's `kind` has the same names; it is told apart by where the `kind` property is declared,
// which a name-counting script cannot see.
import ts from 'typescript';

const defaultUniqueKinds = ['call', 'if', 'case', 'process', 'try'];
// The files of a kind's own feature: a Try's is adding its finally branch (`addFinally`).
const defaultUniqueKindFiles = {
  try: ['packages/core/src/commands/branch.ts', 'packages/editor/src/commands/branch-commands.ts'],
};
const defaultSwitchAllowed = [
  'packages/core/src/model/block-kinds.ts',
  'packages/core/src/layout/',
  'packages/core/src/render/',
  'packages/core/src/export/',
  'packages/core/src/format/',
  'packages/editor/src/clipboard/clip-format.ts',
  'packages/editor/src/ui/icons.tsx',
];
const comparisons = new Set(['===', '!==', '==', '!=']);

const norm = (path) => path.replaceAll('\\', '/');
const inFile = (node, suffix) => norm(node.getSourceFile().fileName).endsWith(suffix);

const unwrapEstree = (node) => {
  let current = node;
  while (
    current?.type === 'ChainExpression' ||
    current?.type === 'TSAsExpression' ||
    current?.type === 'TSSatisfiesExpression' ||
    current?.type === 'TSNonNullExpression'
  ) {
    current = current.expression;
  }
  return current;
};

/** The `kind` property declarations of the members of `Block` in `core/src/model/types.ts`. */
function collectBlockKindDeclarations(program, checker) {
  const declarations = new Set();
  const typesFile = program
    .getSourceFiles()
    .find((sf) => norm(sf.fileName).endsWith('packages/core/src/model/types.ts'));
  if (typesFile === undefined) return declarations;
  for (const statement of typesFile.statements) {
    if (ts.isTypeAliasDeclaration(statement) && statement.name.text === 'Block') {
      const blockType = checker.getTypeFromTypeNode(statement.type);
      const members = blockType.isUnion() ? blockType.types : [blockType];
      for (const member of members) {
        const prop = checker.getPropertyOfType(checker.getApparentType(member), 'kind');
        for (const declaration of prop?.declarations ?? []) {
          declarations.add(declaration);
        }
      }
      break;
    }
  }
  return declarations;
}

export const blockKindCompare = {
  meta: {
    type: 'problem',
    schema: [
      {
        type: 'object',
        properties: {
          uniqueKinds: { type: 'array', items: { type: 'string' } },
          uniqueKindFiles: {
            type: 'object',
            additionalProperties: { type: 'array', items: { type: 'string' } },
          },
          switchAllowed: { type: 'array', items: { type: 'string' } },
        },
        additionalProperties: false,
      },
    ],
    messages: {
      table:
        'Read the block kind table (core model/block-kinds) instead of comparing a block kind (ADR-0055).',
      own: "Compare a block kind with '{{kind}}' only in the files of that kind's own feature; elsewhere read the block kind table (ADR-0060).",
      two: 'Comparing a block kind with two kinds classifies it; read the block kind table (ADR-0055).',
      switch:
        'Only the block kind table, the drawing and the format modules switch on a block kind (ADR-0055).',
    },
  },
  create(context) {
    const services = context.sourceCode.parserServices;
    if (!services?.program) return {};
    const checker = services.program.getTypeChecker();
    const uniqueSet = new Set(context.options[0]?.uniqueKinds ?? defaultUniqueKinds);
    const kindFiles = context.options[0]?.uniqueKindFiles ?? defaultUniqueKindFiles;
    const allowed = context.options[0]?.switchAllowed ?? defaultSwitchAllowed;
    const file = norm(context.filename);
    const switchOk = allowed.some((prefix) => file.includes(prefix));
    // Whether this file may compare with a kind whose feature has files of its own: one of those
    // files (an entry is the end of a file's path, not a part of it), or a module that handles
    // every kind on its own.
    const isOwnFile = (kind) => {
      const files = Object.hasOwn(kindFiles, kind) ? kindFiles[kind] : undefined;
      return files === undefined || switchOk || files.some((path) => file.endsWith(path));
    };
    const blockKindDeclarations = collectBlockKindDeclarations(services.program, checker);

    // A `kind` property declared on the members of `Block` in model/types.ts.
    const isBlockKindProperty = (declarations) =>
      declarations.length > 0 && declarations.every((d) => blockKindDeclarations.has(d));

    const isKindAlias = (type) => {
      const symbol = type?.aliasSymbol;
      const declaration = symbol?.declarations?.[0];
      return (
        symbol !== undefined &&
        declaration !== undefined &&
        ((symbol.name === 'BlockKind' && inFile(declaration, 'packages/core/src/model/types.ts')) ||
          (symbol.name.endsWith('Kind') &&
            inFile(declaration, 'packages/core/src/model/block-kinds.ts')))
      );
    };

    // A declared type written as a kind alias (`kind: BlockKind`). The resolved type of
    // `BlockKind` is a plain literal union that has lost the alias, so the written name is read.
    const isKindAliasNode = (typeNode) => {
      if (typeNode === undefined || !ts.isTypeReferenceNode(typeNode)) return false;
      let symbol = checker.getSymbolAtLocation(typeNode.typeName);
      if (symbol !== undefined && symbol.flags & ts.SymbolFlags.Alias) {
        symbol = checker.getAliasedSymbol(symbol);
      }
      const declaration = symbol?.declarations?.[0];
      return (
        symbol !== undefined &&
        declaration !== undefined &&
        ((symbol.name === 'BlockKind' && inFile(declaration, 'packages/core/src/model/types.ts')) ||
          (symbol.name.endsWith('Kind') &&
            inFile(declaration, 'packages/core/src/model/block-kinds.ts')))
      );
    };

    const kindDeclarations = (objectType) => {
      const parts = objectType.isUnion() ? objectType.types : [objectType];
      return parts.flatMap(
        (part) =>
          checker.getPropertyOfType(checker.getApparentType(part), 'kind')?.declarations ?? [],
      );
    };

    // Whether a TypeScript node is a block kind expression (see the rule's definition).
    const isBlockKind = (node, depth = 0) => {
      if (depth > 3) return false;
      if (ts.isParenthesizedExpression(node) || ts.isNonNullExpression(node)) {
        return isBlockKind(node.expression, depth);
      }
      if (ts.isPropertyAccessExpression(node) && node.name.text === 'kind') {
        const symbol = checker.getSymbolAtLocation(node.name);
        if (isBlockKindProperty(symbol?.declarations ?? [])) return true;
        if (symbol?.declarations?.some((d) => isKindAliasNode(d.type)) === true) return true;
        return isBlockKindProperty(kindDeclarations(checker.getTypeAtLocation(node.expression)));
      }
      if (isKindAlias(checker.getTypeAtLocation(node))) return true;
      if (ts.isIdentifier(node)) {
        const declaration = checker.getSymbolAtLocation(node)?.valueDeclaration;
        if (declaration === undefined) return false;
        if (ts.isVariableDeclaration(declaration) || ts.isParameter(declaration)) {
          if (isKindAliasNode(declaration.type)) return true;
          const isConst =
            ts.isVariableDeclaration(declaration) &&
            ts.isVariableDeclarationList(declaration.parent) &&
            (declaration.parent.flags & ts.NodeFlags.Const) !== 0;
          if (isConst && declaration.initializer !== undefined) {
            return isBlockKind(declaration.initializer, depth + 1);
          }
        }
        if (ts.isBindingElement(declaration) && ts.isObjectBindingPattern(declaration.parent)) {
          const propName = declaration.propertyName ?? declaration.name;
          if (ts.isIdentifier(propName) && propName.text === 'kind') {
            return isBlockKindProperty(
              kindDeclarations(checker.getTypeAtLocation(declaration.parent)),
            );
          }
        }
      }
      return false;
    };

    const isKindExpr = (esNode) => {
      const target = unwrapEstree(esNode);
      const tsNode = target === undefined ? undefined : services.esTreeNodeToTSNodeMap.get(target);
      return tsNode !== undefined && isBlockKind(tsNode);
    };

    const stringOf = (node) => {
      const target = unwrapEstree(node);
      if (target?.type === 'Literal' && typeof target.value === 'string') return target.value;
      if (target?.type === 'TemplateLiteral' && target.expressions.length === 0) {
        return target.quasis[0].value.cooked;
      }
      return undefined;
    };

    /** Whether `callNode` is `[...].includes(x)` or `new Set(...).has(x)`. */
    const isLiteralSetCall = (callNode) => {
      const callee = unwrapEstree(callNode.callee);
      if (
        callee?.type !== 'MemberExpression' ||
        callee.computed ||
        callee.property.type !== 'Identifier'
      ) {
        return false;
      }
      const object = unwrapEstree(callee.object);
      if (callee.property.name === 'includes') {
        return object?.type === 'ArrayExpression';
      }
      if (callee.property.name === 'has') {
        const ctor = object?.type === 'NewExpression' ? unwrapEstree(object.callee) : undefined;
        return ctor?.type === 'Identifier' && ctor.name === 'Set';
      }
      return false;
    };

    const logicRoot = (node) => {
      let root = node;
      while (root.parent?.type === 'LogicalExpression') root = root.parent;
      return root;
    };

    const exprKey = (expr) => context.sourceCode.getText(unwrapEstree(expr));
    const groups = new Map(); // root node -> Map(expression text -> Set(kind))

    return {
      BinaryExpression(node) {
        if (!comparisons.has(node.operator)) return;
        const [expr, literal] =
          stringOf(node.right) !== undefined ? [node.left, node.right] : [node.right, node.left];
        const value = stringOf(literal);
        if (value === undefined || !isKindExpr(expr)) return;
        if (!uniqueSet.has(value)) {
          context.report({ node, messageId: 'table' });
        } else if (!isOwnFile(value)) {
          context.report({ node, messageId: 'own', data: { kind: value } });
        }
        const root = logicRoot(node);
        const key = exprKey(expr);
        const perExpr = groups.get(root) ?? new Map();
        perExpr.set(key, (perExpr.get(key) ?? new Set()).add(value));
        groups.set(root, perExpr);
      },
      CallExpression(node) {
        if (
          node.arguments.length === 1 &&
          isLiteralSetCall(node) &&
          isKindExpr(node.arguments[0])
        ) {
          context.report({ node, messageId: 'table' });
        }
      },
      SwitchStatement(node) {
        if (!switchOk && isKindExpr(node.discriminant)) {
          context.report({ node, messageId: 'switch' });
        }
      },
      'Program:exit'() {
        for (const [root, perExpr] of groups) {
          if ([...perExpr.values()].some((kinds) => kinds.size >= 2)) {
            context.report({ node: root, messageId: 'two' });
          }
        }
      },
    };
  },
};
