import { describe, expect, it } from 'vitest'
import { generateSql } from './sql-from-data'

describe('generateSql', () => {
  it('infers PostgreSQL types from JSON and writes INSERT rows', () => {
    const result = generateSql(
      JSON.stringify([
        { id: 1, name: 'Ala', active: true, score: 1.5 },
        { id: 2, name: "O'Hara", active: false, score: 2 },
      ]),
      { dialect: 'postgresql', tableName: 'users', sourceKind: 'json' },
    )
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.value).toContain('CREATE TABLE "users"')
    expect(result.value).toContain('"id" BIGINT NOT NULL')
    expect(result.value).toContain('"name" TEXT NOT NULL')
    expect(result.value).toContain('"active" BOOLEAN NOT NULL')
    expect(result.value).toContain('"score" NUMERIC NOT NULL')
    expect(result.value).toContain(`INSERT INTO "users" ("id", "name", "active", "score") VALUES (1, 'Ala', TRUE, 1.5);`)
    expect(result.value).toContain(`'O''Hara'`)
  })

  it('reads CSV and uses MySQL quoting', () => {
    const result = generateSql('id,email\n1,ala@example.com\n2,\n', {
      dialect: 'mysql',
      tableName: 'kontakty',
      sourceKind: 'csv',
    })
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.value).toContain('CREATE TABLE `kontakty`')
    expect(result.value).toContain('`email` TEXT')
    expect(result.value).toContain('NULL')
  })

  it('maps booleans to integers for SQLite', () => {
    const result = generateSql('[{"ok":true}]', {
      dialect: 'sqlite',
      tableName: 'flags',
      sourceKind: 'json',
    })
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.value).toContain('"ok" INTEGER NOT NULL')
    expect(result.value).toContain('VALUES (1);')
  })

  it('rejects an invalid table name', () => {
    const result = generateSql('[{"id":1}]', {
      dialect: 'postgresql',
      tableName: 'zła nazwa',
      sourceKind: 'json',
    })
    expect(result.ok).toBe(false)
  })
})
