import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import ts from 'typescript'

const ROOT = process.cwd()
const SRC = join(ROOT, 'src')

function walk(dir) {
  const out = []
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    const stat = statSync(full)
    if (stat.isDirectory()) out.push(...walk(full))
    else out.push(full)
  }
  return out
}

const allFiles = walk(SRC)
  .filter((file) => /\.(ts|tsx)$/.test(file))
  .map((file) => relative(ROOT, file).split(sep).join('/'))
  .sort()

const isTestFile = (file) => /\.test\.tsx?$/.test(file) || file.includes('/src/test/')
const productionFiles = allFiles.filter((file) => !isTestFile(file))
const testFiles = allFiles.filter(isTestFile)

function buildLineStarts(text) {
  const starts = [0]
  for (let i = 0; i < text.length; i += 1) {
    if (text[i] === '\n') starts.push(i + 1)
  }
  return starts
}

function lineAt(starts, pos) {
  let low = 0
  let high = starts.length - 1
  while (low <= high) {
    const mid = (low + high) >> 1
    if (starts[mid] <= pos) low = mid + 1
    else high = mid - 1
  }
  return Math.max(1, low)
}

function isFunctionLike(node) {
  return (
    ts.isFunctionDeclaration(node) ||
    ts.isFunctionExpression(node) ||
    ts.isArrowFunction(node) ||
    ts.isMethodDeclaration(node) ||
    ts.isConstructorDeclaration(node) ||
    ts.isGetAccessorDeclaration(node) ||
    ts.isSetAccessorDeclaration(node)
  )
}

function functionName(node) {
  if (node.name && ts.isIdentifier(node.name)) return node.name.text
  if (node.name && ts.isStringLiteral(node.name)) return node.name.text
  if (ts.isConstructorDeclaration(node)) return 'constructor'
  const parent = node.parent
  if (parent && ts.isVariableDeclaration(parent) && ts.isIdentifier(parent.name)) {
    return parent.name.text
  }
  if (parent && ts.isPropertyAssignment(parent)) {
    if (ts.isIdentifier(parent.name)) return parent.name.text
    if (ts.isStringLiteral(parent.name)) return parent.name.text
  }
  if (parent && ts.isPropertyDeclaration(parent) && ts.isIdentifier(parent.name)) {
    return parent.name.text
  }
  return '(anónima)'
}

function hasJsx(node) {
  let found = false
  const visit = (child) => {
    if (found) return
    if (
      ts.isJsxElement(child) ||
      ts.isJsxSelfClosingElement(child) ||
      ts.isJsxFragment(child)
    ) {
      found = true
      return
    }
    ts.forEachChild(child, visit)
  }
  visit(node)
  return found
}

const COMPLEXITY_KINDS = new Set([
  ts.SyntaxKind.IfStatement,
  ts.SyntaxKind.ConditionalExpression,
  ts.SyntaxKind.ForStatement,
  ts.SyntaxKind.ForInStatement,
  ts.SyntaxKind.ForOfStatement,
  ts.SyntaxKind.WhileStatement,
  ts.SyntaxKind.DoStatement,
  ts.SyntaxKind.CaseClause,
  ts.SyntaxKind.CatchClause,
])

const LOGICAL_OPS = new Set([
  ts.SyntaxKind.AmpersandAmpersandToken,
  ts.SyntaxKind.BarBarToken,
  ts.SyntaxKind.QuestionQuestionToken,
])

function cyclomatic(fnNode) {
  let complexity = 1
  const visit = (node) => {
    if (node !== fnNode && isFunctionLike(node)) return
    if (COMPLEXITY_KINDS.has(node.kind)) complexity += 1
    if (ts.isBinaryExpression(node) && LOGICAL_OPS.has(node.operatorToken.kind)) {
      complexity += 1
    }
    ts.forEachChild(node, visit)
  }
  visit(fnNode)
  return complexity
}

function analyzeFile(file) {
  const abs = join(ROOT, file)
  const text = readFileSync(abs, 'utf8')
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, file.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS)
  const starts = buildLineStarts(text)
  const lines = text.split(/\r?\n/)
  if (lines.length > 0 && lines[lines.length - 1] === '') lines.pop()

  const scanner = ts.createScanner(ts.ScriptTarget.Latest, false, source.languageVariant, text)
  const codeLines = new Set()
  const commentLines = new Set()
  let token = scanner.scan()
  while (token !== ts.SyntaxKind.EndOfFileToken) {
    if (
      token === ts.SyntaxKind.SingleLineCommentTrivia ||
      token === ts.SyntaxKind.MultiLineCommentTrivia
    ) {
      const from = lineAt(starts, scanner.getTokenPos())
      const to = lineAt(starts, Math.max(scanner.getTokenPos(), scanner.getTextPos() - 1))
      for (let line = from; line <= to; line += 1) commentLines.add(line)
    } else if (
      token !== ts.SyntaxKind.NewLineTrivia &&
      token !== ts.SyntaxKind.WhitespaceTrivia &&
      token !== ts.SyntaxKind.ShebangTrivia &&
      token !== ts.SyntaxKind.ConflictMarkerTrivia
    ) {
      const from = lineAt(starts, scanner.getTokenPos())
      const to = lineAt(starts, Math.max(scanner.getTokenPos(), scanner.getTextPos() - 1))
      for (let line = from; line <= to; line += 1) codeLines.add(line)
    }
    token = scanner.scan()
  }

  const commentOnlyLines = [...commentLines].filter((line) => !codeLines.has(line))
  const blankLines = lines.filter((line) => line.trim() === '').length
  // Partición exacta de las líneas físicas: una línea en blanco dentro de un
  // template literal no se cuenta como efectiva para que la suma cuadre.
  const effectiveCodeLines = Math.max(0, lines.length - blankLines - commentOnlyLines.length)
  const functions = []
  const interfaces = []
  const typeAliases = []
  const components = []

  const visit = (node) => {
    if (isFunctionLike(node)) {
      const name = functionName(node)
      functions.push({
        file,
        name,
        line: lineAt(starts, node.getStart(source)),
        complexity: cyclomatic(node),
        kind: ts.SyntaxKind[node.kind],
      })
      if (file.endsWith('.tsx') && /^[A-Z]/.test(name) && hasJsx(node)) {
        components.push(name)
      }
    }
    if (ts.isInterfaceDeclaration(node)) {
      interfaces.push({ file, name: node.name.text, line: lineAt(starts, node.getStart(source)) })
    }
    if (ts.isTypeAliasDeclaration(node)) {
      typeAliases.push({ file, name: node.name.text, line: lineAt(starts, node.getStart(source)) })
    }
    ts.forEachChild(node, visit)
  }
  visit(source)

  return {
    file,
    totalLines: lines.length,
    codeLines: effectiveCodeLines,
    commentLines: commentOnlyLines.length,
    anyCommentLines: commentLines.size,
    blankLines,
    bytes: Buffer.byteLength(text, 'utf8'),
    functions,
    interfaces,
    typeAliases,
    components,
  }
}

const analyses = productionFiles.map(analyzeFile)
const testAnalyses = testFiles.map(analyzeFile)

function summarize(group) {
  const functions = group.flatMap((item) => item.functions)
  const complexities = functions.map((fn) => fn.complexity)
  const total = complexities.reduce((sum, value) => sum + value, 0)
  return {
    files: group.length,
    totalLines: group.reduce((sum, item) => sum + item.totalLines, 0),
    codeLines: group.reduce((sum, item) => sum + item.codeLines, 0),
    commentLines: group.reduce((sum, item) => sum + item.commentLines, 0),
    blankLines: group.reduce((sum, item) => sum + item.blankLines, 0),
    bytes: group.reduce((sum, item) => sum + item.bytes, 0),
    functions: functions.length,
    interfaces: group.reduce((sum, item) => sum + item.interfaces.length, 0),
    typeAliases: group.reduce((sum, item) => sum + item.typeAliases.length, 0),
    components: group.reduce((sum, item) => sum + item.components.length, 0),
    averageComplexity: complexities.length ? Number((total / complexities.length).toFixed(2)) : 0,
    maxComplexity: complexities.length ? Math.max(...complexities) : 0,
    functionsOver10: complexities.filter((value) => value > 10).length,
    functionsOver15: complexities.filter((value) => value > 15).length,
  }
}

const topComplex = analyses
  .flatMap((item) => item.functions)
  .sort((a, b) => b.complexity - a.complexity || a.file.localeCompare(b.file))
  .slice(0, 20)

const fileSizes = [...analyses]
  .sort((a, b) => b.totalLines - a.totalLines)
  .slice(0, 20)
  .map((item) => ({
    file: item.file,
    totalLines: item.totalLines,
    codeLines: item.codeLines,
    commentLines: item.commentLines,
    functions: item.functions.length,
  }))

const packageJson = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'))
const routesSource = readFileSync(join(SRC, 'routes/AppRoutes.tsx'), 'utf8')
const routeDeclarations = (routesSource.match(/<Route\b/g) ?? []).length
const indexRoutes = (routesSource.match(/\bindex\s+element=/g) ?? []).length
const routes = routeDeclarations - indexRoutes

const result = {
  generatedAt: new Date().toISOString(),
  tool: 'Script propio con la API del compilador TypeScript',
  typescriptVersion: ts.version,
  criteria: {
    cyclomatic:
      'Complejidad = 1 + if + ternario + for + for-in + for-of + while + do + case + catch + operadores lógicos &&, || y ??. No se incluyen funciones anidadas en la función contenedora.',
    lines:
      'Líneas efectivas = líneas físicas que no están en blanco ni son solo comentario, de modo que efectivas + comentario + blancas = totales.',
    components:
      'Componentes React = funciones con nombre en mayúscula en archivos .tsx cuyo cuerpo contiene JSX.',
  },
  production: summarize(analyses),
  tests: summarize(testAnalyses),
  totals: {
    sourceFiles: allFiles.length,
    productionFiles: productionFiles.length,
    testFiles: testFiles.length,
    modules: [...new Set(productionFiles.map((file) => file.split('/').slice(0, 2).join('/')))].length,
    routes,
    routeDeclarations,
    indexRoutes,
    componentFiles: [...new Set(analyses.filter((item) => item.components.length > 0).map((item) => item.file))].length,
    dependencies: Object.keys(packageJson.dependencies ?? {}).length,
    devDependencies: Object.keys(packageJson.devDependencies ?? {}).length,
    declaredDependencies:
      Object.keys(packageJson.dependencies ?? {}).length +
      Object.keys(packageJson.devDependencies ?? {}).length,
  },
  topComplex,
  fileSizes,
  perFile: analyses.map((item) => ({
    file: item.file,
    totalLines: item.totalLines,
    codeLines: item.codeLines,
    commentLines: item.commentLines,
    blankLines: item.blankLines,
    functions: item.functions.length,
    interfaces: item.interfaces.length,
    typeAliases: item.typeAliases.length,
    components: item.components.length,
    maxComplexity: item.functions.length
      ? Math.max(...item.functions.map((fn) => fn.complexity))
      : 0,
  })),
  testPerFile: testAnalyses.map((item) => ({
    file: item.file,
    totalLines: item.totalLines,
    codeLines: item.codeLines,
    functions: item.functions.length,
  })),
}

const out = join(ROOT, 'auditoria-semana15/evidencias/logs/metricas_codigo.json')
writeFileSync(out, JSON.stringify(result, null, 2), 'utf8')

console.log(JSON.stringify({
  production: result.production,
  tests: result.tests,
  totals: result.totals,
  top10: result.topComplex.slice(0, 10),
}, null, 2))
console.log(`\nDetalle guardado en ${out}`)
