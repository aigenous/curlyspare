import { describe, expect, it } from 'vitest'
import { defaultProjectOptions, generateProjectFiles, parseScripts } from './project-config'

describe('generateProjectFiles', () => {
  it('builds the Vue preset with the selected package metadata', () => {
    const files = generateProjectFiles({
      ...defaultProjectOptions('vue-vite-ts'),
      name: 'Panel Klienta',
      version: '1.2.3',
      license: 'Apache-2.0',
    })
    const paths = files.map((file) => file.path)
    expect(paths).toEqual([
      'package.json',
      'tsconfig.json',
      'eslint.config.mjs',
      '.prettierrc',
      '.gitignore',
      '.editorconfig',
      'Dockerfile',
      '.dockerignore',
      '.github/workflows/ci.yml',
    ])
    const pkg = JSON.parse(files[0]?.content ?? '{}') as { name: string; version: string; license: string; scripts: Record<string, string> }
    expect(pkg.name).toBe('panel-klienta')
    expect(pkg.version).toBe('1.2.3')
    expect(pkg.license).toBe('Apache-2.0')
    expect(pkg.scripts.dev).toBe('vite')
    expect(files.find((file) => file.path === 'Dockerfile')?.content).toContain('nginx')
  })

  it('emits Python files and skips TypeScript configs by default', () => {
    const files = generateProjectFiles(defaultProjectOptions('python'))
    const paths = files.map((file) => file.path)
    expect(paths).toContain('pyproject.toml')
    expect(paths).toContain('.github/workflows/ci.yml')
    expect(paths).not.toContain('package.json')
    expect(paths).not.toContain('tsconfig.json')
    expect(files.find((file) => file.path === 'pyproject.toml')?.content).toContain('requires-python')
    expect(files.find((file) => file.path === '.github/workflows/ci.yml')?.content).toContain('setup-python')
  })

  it('honours file toggles and custom scripts', () => {
    const options = defaultProjectOptions('node-ts')
    options.files = {
      packageJson: true,
      tsconfig: false,
      eslint: false,
      prettier: false,
      gitignore: true,
      editorconfig: false,
      docker: false,
      ci: false,
      pyproject: false,
    }
    options.scriptsText = 'dev=node --watch src/index.ts\nstart=node dist/index.js'
    const files = generateProjectFiles(options)
    expect(files.map((file) => file.path)).toEqual(['package.json', '.gitignore'])
    const pkg = JSON.parse(files[0]?.content ?? '{}') as { scripts: Record<string, string> }
    expect(pkg.scripts).toEqual({
      dev: 'node --watch src/index.ts',
      start: 'node dist/index.js',
    })
  })

  it('parses script lines and ignores comments', () => {
    expect(parseScripts('dev=vite\n# skip\n\nbuild=vite build')).toEqual({
      dev: 'vite',
      build: 'vite build',
    })
  })
})
