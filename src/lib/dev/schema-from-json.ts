import { err, ok, type Result } from './result'

export type JsonSchemaDraft = 'draft-07' | '2020-12'

export interface SchemaOptions {
  rootName: string
  strict: boolean
  optional: boolean
  draft: JsonSchemaDraft
}

export interface GeneratedSchemas {
  typescript: string
  zod: string
  jsonSchema: string
}

interface FieldModel {
  name: string
  schema: SchemaNode
  optional: boolean
}

interface ObjectModel {
  kind: 'object'
  name: string
  fields: FieldModel[]
}

type SchemaNode =
  | { kind: 'null' }
  | { kind: 'boolean' }
  | { kind: 'number'; integer: boolean }
  | { kind: 'string' }
  | { kind: 'array'; items: SchemaNode }
  | { kind: 'union'; options: SchemaNode[] }
  | { kind: 'ref'; name: string }
  | ObjectModel

const NAME_PATTERN = /^[A-Za-z_][A-Za-z0-9_]*$/

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function typeName(hint: string, used: Set<string>): string {
  const parts = hint
    .replace(/[^A-Za-z0-9]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter((part) => part !== '')
  let base = parts.map((part) => `${part[0]?.toUpperCase() ?? ''}${part.slice(1)}`).join('')
  if (!/^[A-Za-z_]/.test(base)) base = `T${base}`
  if (base === '') base = 'Value'
  let name = base
  let suffix = 2
  while (used.has(name)) {
    name = `${base}${suffix}`
    suffix += 1
  }
  used.add(name)
  return name
}

function sameNode(left: SchemaNode, right: SchemaNode): boolean {
  return JSON.stringify(left) === JSON.stringify(right)
}

function unionOf(nodes: SchemaNode[]): SchemaNode {
  const flat: SchemaNode[] = []
  for (const node of nodes) {
    if (node.kind === 'union') flat.push(...node.options)
    else flat.push(node)
  }
  const unique: SchemaNode[] = []
  for (const node of flat) {
    if (!unique.some((item) => sameNode(item, node))) unique.push(node)
  }
  if (unique.length === 1) return unique[0]!
  return { kind: 'union', options: unique }
}

function infer(value: unknown, hint: string, used: Set<string>, objects: ObjectModel[]): SchemaNode {
  if (value === null) return { kind: 'null' }
  if (typeof value === 'boolean') return { kind: 'boolean' }
  if (typeof value === 'number') return { kind: 'number', integer: Number.isInteger(value) }
  if (typeof value === 'string') return { kind: 'string' }
  if (Array.isArray(value)) {
    if (value.length === 0) return { kind: 'array', items: { kind: 'union', options: [{ kind: 'null' }] } }
    return { kind: 'array', items: unionOf(value.map((item, index) => infer(item, `${hint}${index}`, used, objects))) }
  }
  if (isRecord(value)) {
    const name = typeName(hint, used)
    const model: ObjectModel = { kind: 'object', name, fields: [] }
    objects.push(model)
    for (const [key, child] of Object.entries(value)) {
      model.fields.push({
        name: key,
        schema: infer(child, key, used, objects),
        optional: false,
      })
    }
    return { kind: 'ref', name }
  }
  return { kind: 'string' }
}

function mergeObjects(samples: Record<string, unknown>[], hint: string, used: Set<string>, objects: ObjectModel[], optional: boolean): SchemaNode {
  const name = typeName(hint, used)
  const model: ObjectModel = { kind: 'object', name, fields: [] }
  objects.push(model)
  const keys: string[] = []
  const seen = new Set<string>()
  for (const sample of samples) {
    for (const key of Object.keys(sample)) {
      if (seen.has(key)) continue
      seen.add(key)
      keys.push(key)
    }
  }
  for (const key of keys) {
    const present = samples.filter((sample) => key in sample)
    const values = present.map((sample) => sample[key])
    model.fields.push({
      name: key,
      schema: inferMerged(values, key, used, objects, optional),
      optional: optional && present.length < samples.length,
    })
  }
  return { kind: 'ref', name }
}

function inferMerged(values: unknown[], hint: string, used: Set<string>, objects: ObjectModel[], optional: boolean): SchemaNode {
  if (values.length === 0) return { kind: 'null' }
  if (values.every((value) => isRecord(value))) {
    return mergeObjects(values as Record<string, unknown>[], hint, used, objects, optional)
  }
  if (values.every((value) => Array.isArray(value))) {
    const items = values.flat() as unknown[]
    return { kind: 'array', items: inferMerged(items, `${hint}Item`, used, objects, optional) }
  }
  return unionOf(values.map((value) => infer(value, hint, used, objects)))
}

function tsType(node: SchemaNode): string {
  switch (node.kind) {
    case 'null':
      return 'null'
    case 'boolean':
      return 'boolean'
    case 'number':
      return 'number'
    case 'string':
      return 'string'
    case 'array':
      return `${wrapUnion(tsType(node.items))}[]`
    case 'union':
      return node.options.map(tsType).join(' | ')
    case 'ref':
      return node.name
    case 'object':
      return node.name
    default: {
      const unreachable: never = node
      return unreachable
    }
  }
}

function wrapUnion(type: string): string {
  return type.includes('|') ? `(${type})` : type
}

function propertyName(name: string): string {
  return NAME_PATTERN.test(name) ? name : JSON.stringify(name)
}

function renderTypescript(objects: ObjectModel[]): string {
  return objects
    .map((object) => {
      const fields = object.fields
        .map((field) => `  ${propertyName(field.name)}${field.optional ? '?' : ''}: ${tsType(field.schema)}`)
        .join('\n')
      return `export interface ${object.name} {\n${fields}\n}`
    })
    .join('\n\n')
}

function zodType(node: SchemaNode, strict: boolean): string {
  switch (node.kind) {
    case 'null':
      return 'z.null()'
    case 'boolean':
      return 'z.boolean()'
    case 'number':
      return node.integer ? 'z.number().int()' : 'z.number()'
    case 'string':
      return 'z.string()'
    case 'array':
      return `z.array(${zodType(node.items, strict)})`
    case 'union':
      return `z.union([${node.options.map((option) => zodType(option, strict)).join(', ')}])`
    case 'ref':
      return `${node.name}Schema`
    case 'object':
      return `${node.name}Schema`
    default: {
      const unreachable: never = node
      return unreachable
    }
  }
}

function renderZod(objects: ObjectModel[], strict: boolean): string {
  const body = objects
    .map((object) => {
      const fields = object.fields
        .map((field) => {
          const schema = zodType(field.schema, strict)
          return `  ${propertyName(field.name)}: ${field.optional ? `${schema}.optional()` : schema},`
        })
        .join('\n')
      const suffix = strict ? '.strict()' : ''
      return `export const ${object.name}Schema = z.object({\n${fields}\n})${suffix}\nexport type ${object.name} = z.infer<typeof ${object.name}Schema>`
    })
    .join('\n\n')
  return `import { z } from 'zod'\n\n${body}\n`
}

function jsonSchemaNode(node: SchemaNode, objects: ObjectModel[], strict: boolean, draft: JsonSchemaDraft): Record<string, unknown> {
  switch (node.kind) {
    case 'null':
      return { type: 'null' }
    case 'boolean':
      return { type: 'boolean' }
    case 'number':
      return { type: node.integer ? 'integer' : 'number' }
    case 'string':
      return { type: 'string' }
    case 'array':
      return { type: 'array', items: jsonSchemaNode(node.items, objects, strict, draft) }
    case 'union':
      return { anyOf: node.options.map((option) => jsonSchemaNode(option, objects, strict, draft)) }
    case 'ref':
      return draft === 'draft-07' ? { $ref: `#/definitions/${node.name}` } : { $ref: `#/$defs/${node.name}` }
    case 'object': {
      const properties: Record<string, unknown> = {}
      const required: string[] = []
      for (const field of node.fields) {
        properties[field.name] = jsonSchemaNode(field.schema, objects, strict, draft)
        if (!field.optional) required.push(field.name)
      }
      const schema: Record<string, unknown> = { type: 'object', properties }
      if (required.length > 0) schema.required = required
      if (strict) schema.additionalProperties = false
      return schema
    }
    default: {
      const unreachable: never = node
      return unreachable
    }
  }
}

function renderJsonSchema(root: SchemaNode, objects: ObjectModel[], options: SchemaOptions): string {
  const defs: Record<string, unknown> = {}
  for (const object of objects) {
    defs[object.name] = jsonSchemaNode(object, objects, options.strict, options.draft)
  }
  const schema: Record<string, unknown> = {
    $schema:
      options.draft === 'draft-07'
        ? 'http://json-schema.org/draft-07/schema#'
        : 'https://json-schema.org/draft/2020-12/schema',
    title: options.rootName,
    ...jsonSchemaNode(root, objects, options.strict, options.draft),
  }
  if (options.draft === 'draft-07') schema.definitions = defs
  else schema.$defs = defs
  return `${JSON.stringify(schema, null, 2)}\n`
}

export function generateSchemas(source: string, options: SchemaOptions): Result<GeneratedSchemas> {
  let parsed: unknown
  try {
    parsed = JSON.parse(source) as unknown
  } catch {
    return err('Niepoprawny JSON.')
  }
  const rootName = NAME_PATTERN.test(options.rootName.trim()) ? options.rootName.trim() : 'Root'
  const used = new Set<string>()
  const objects: ObjectModel[] = []
  let root: SchemaNode
  if (Array.isArray(parsed) && parsed.every((item) => isRecord(item))) {
    root = mergeObjects(parsed as Record<string, unknown>[], rootName, used, objects, options.optional)
  } else if (isRecord(parsed)) {
    root = infer(parsed, rootName, used, objects)
    if (options.optional) {
      // Single object: every present key stays required unless optional is requested globally.
      const model = objects.find((item) => item.kind === 'object' && root.kind === 'ref' && item.name === root.name)
      if (model) {
        for (const field of model.fields) field.optional = true
      }
    }
  } else {
    root = infer(parsed, rootName, used, objects)
  }

  const typescript =
    objects.length > 0
      ? `${renderTypescript(objects)}\n`
      : `export type ${rootName} = ${tsType(root)}\n`
  return ok({
    typescript,
    zod: objects.length > 0 ? renderZod(objects, options.strict) : `import { z } from 'zod'\n\nexport const ${rootName}Schema = ${zodType(root, options.strict)}\n`,
    jsonSchema: renderJsonSchema(root, objects, { ...options, rootName }),
  })
}
