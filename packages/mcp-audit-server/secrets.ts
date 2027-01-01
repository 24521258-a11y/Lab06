import ts from "typescript";

// Only return locations. Never echo source text or the detected values.
export function literalLines(file: string, text: string) {
  const src = ts.createSourceFile(
    file,
    text,
    ts.ScriptTarget.Latest,
    true,
    file.endsWith("fixture") ? ts.ScriptKind.TSX : undefined,
  );
  const lines = new Set<number>();
  function visit(node: ts.Node) {
    if (ts.isVariableDeclaration(node) || ts.isPropertyAssignment(node)) {
      const name = node.name.getText(src).replace(/['"_\-]/g, "");
      let value = node.initializer;
      while (
        value &&
        (ts.isAsExpression(value) || ts.isParenthesizedExpression(value))
      )
        value = value.expression;
      if (
        /(?:secret|apikey|password|token|privatekey|accesskey)$/i.test(name) &&
        value &&
        ts.isStringLiteralLike(value) &&
        value.text.length >= 8
      )
        lines.add(
          src.getLineAndCharacterOfPosition(node.getStart(src)).line + 1,
        );
    }
    ts.forEachChild(node, visit);
  }
  visit(src);
  return lines;
}
