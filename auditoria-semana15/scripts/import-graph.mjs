import { readFileSync, readdirSync, statSync, writeFileSync, mkdirSync } from 'node:fs'
import { join, relative, resolve, dirname } from 'node:path'

const ROOT = resolve('src')
const OUT = 'auditoria-semana15/evidencias/logs'
mkdirSync(OUT, { recursive: true })

function walk(dir) {
  const entries = []
  for (const name of readdirSync(dir)) {
    const full = join(dir, name)
    const stat = statSync(full)
    if (stat.isDirectory()) entries.push(...walk(full))
    else if (/\.(ts|tsx)$/.test(name) && !/\.test\./.test(name) && !name.endsWith('.d.ts')) entries.push(full)
  }
  return entries
}

const files = walk(ROOT)
const fileSet = new Set(files.map((f) => f.replace(/\\/g, '/')))

function resolveSpecifier(fromFile, specifier) {
  let base
  if (specifier.startsWith('@/')) base = join(ROOT, specifier.slice(2))
  else if (specifier.startsWith('.')) base = resolve(dirname(fromFile), specifier)
  else return null
  for (const suffix of ['', '.ts', '.tsx', '/index.ts', '/index.tsx']) {
    const candidate = (base + suffix).replace(/\\/g, '/')
    if (fileSet.has(candidate)) return candidate
  }
  return null
}

const edges = new Map()
for (const file of files) {
  const source = readFileSync(file, 'utf8')
  const key = file.replace(/\\/g, '/')
  const targets = new Set()
  for (const match of source.matchAll(/(?:import|export)[^'"]*?from\s+['"]([^'"]+)['"]/g)) {
    const target = resolveSpecifier(file, match[1])
    if (target && target !== key) targets.add(target)
  }
  edges.set(key, [...targets])
}

const cycles = []
const state = new Map()
const stack = []
function dfs(node) {
  state.set(node, 'visiting')
  stack.push(node)
  for (const next of edges.get(node) ?? []) {
    const status = state.get(next)
    if (status === 'visiting') {
      const index = stack.indexOf(next)
      cycles.push(stack.slice(index).concat(next).map((p) => relative(process.cwd(), p).replace(/\\/g, '/')))
    } else if (!status) {
      dfs(next)
    }
  }
  stack.pop()
  state.set(node, 'done')
}
for (const node of edges.keys()) if (!state.get(node)) dfs(node)

const fanIn = new Map([...edges.keys()].map((k) => [k, 0]))
for (const [, targets] of edges) {
  for (const target of targets) fanIn.set(target, (fanIn.get(target) ?? 0) + 1)
}
const modules = (path) => relative(process.cwd(), path).replace(/\\/g, '/')
const ranking = [...fanIn.entries()]
  .map(([file, value]) => ({ file: modules(file), fanIn: value, fanOut: (edges.get(file) ?? []).length }))
  .sort((a, b) => b.fanIn - a.fanIn || b.fanOut - a.fanOut)

const result = {
  generatedAt: new Date().toISOString(),
  tool: 'Script propio: análisis de imports estáticos con resolución de alias @/ y rutas relativas',
  nodes: edges.size,
  edges: [...edges.values()].reduce((sum, list) => sum + list.length, 0),
  cycles,
  cycleCount: cycles.length,
  topFanIn: ranking.slice(0, 15),
}
writeFileSync(`${OUT}/import_graph.json`, JSON.stringify(result, null, 2), 'utf8')
console.log(JSON.stringify({ nodes: result.nodes, edges: result.edges, cycleCount: result.cycleCount, cycles, topFanIn: result.topFanIn }, null, 2))
