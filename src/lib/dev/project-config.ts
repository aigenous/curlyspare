import { assertNever } from './result'

export type ProjectPreset = 'vue-vite-ts' | 'react-next-ts' | 'node-ts' | 'nestjs' | 'python'

export interface ProjectFileToggles {
  packageJson: boolean
  tsconfig: boolean
  eslint: boolean
  prettier: boolean
  gitignore: boolean
  editorconfig: boolean
  docker: boolean
  ci: boolean
  pyproject: boolean
}

export interface ProjectConfigOptions {
  preset: ProjectPreset
  name: string
  version: string
  license: string
  packageType: 'module' | 'commonjs'
  scriptsText: string
  nodeVersion: string
  pythonVersion: string
  files: ProjectFileToggles
}

export interface GeneratedFile {
  path: string
  content: string
}

export const presetLabels: Record<ProjectPreset, string> = {
  'vue-vite-ts': 'Vue 3 + Vite + TS',
  'react-next-ts': 'React + Next.js + TS',
  'node-ts': 'Node.js + TS',
  nestjs: 'NestJS',
  python: 'Python',
}

export function defaultToggles(preset: ProjectPreset): ProjectFileToggles {
  const python = preset === 'python'
  return {
    packageJson: !python,
    tsconfig: !python,
    eslint: !python,
    prettier: !python,
    gitignore: true,
    editorconfig: true,
    docker: true,
    ci: true,
    pyproject: python,
  }
}

export function defaultScripts(preset: ProjectPreset): Record<string, string> {
  switch (preset) {
    case 'vue-vite-ts':
      return {
        dev: 'vite',
        build: 'vue-tsc -b && vite build',
        preview: 'vite preview',
        lint: 'eslint .',
        test: 'vitest run',
      }
    case 'react-next-ts':
      return {
        dev: 'next dev',
        build: 'next build',
        start: 'next start',
        lint: 'eslint .',
        test: 'vitest run',
      }
    case 'node-ts':
      return {
        dev: 'tsx watch src/index.ts',
        build: 'tsc -p tsconfig.json',
        start: 'node dist/index.js',
        lint: 'eslint .',
        test: 'vitest run',
      }
    case 'nestjs':
      return {
        start: 'nest start',
        'start:dev': 'nest start --watch',
        build: 'nest build',
        lint: 'eslint .',
        test: 'jest',
      }
    case 'python':
      return {
        start: 'python -m app',
        test: 'pytest',
        lint: 'ruff check .',
      }
    default:
      return assertNever(preset)
  }
}

export function scriptsToText(scripts: Record<string, string>): string {
  return Object.entries(scripts)
    .map(([name, command]) => `${name}=${command}`)
    .join('\n')
}

export function parseScripts(text: string): Record<string, string> {
  const scripts: Record<string, string> = {}
  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim()
    if (trimmed === '' || trimmed.startsWith('#')) continue
    const eq = trimmed.indexOf('=')
    if (eq <= 0) continue
    scripts[trimmed.slice(0, eq).trim()] = trimmed.slice(eq + 1).trim()
  }
  return scripts
}

function safeName(name: string): string {
  const slug = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return slug || 'moj-projekt'
}

function json(value: unknown): string {
  return `${JSON.stringify(value, null, 2)}\n`
}

function packageJson(options: ProjectConfigOptions): string {
  const scripts = parseScripts(options.scriptsText)
  const body: Record<string, unknown> = {
    name: safeName(options.name),
    version: options.version.trim() || '0.1.0',
    private: true,
    license: options.license.trim() || 'MIT',
    type: options.packageType,
    scripts,
  }
  switch (options.preset) {
    case 'vue-vite-ts':
      body.dependencies = { vue: '^3.5.0' }
      body.devDependencies = {
        '@vitejs/plugin-vue': '^6.0.0',
        typescript: '^5.9.0',
        vite: '^7.0.0',
        'vue-tsc': '^3.0.0',
      }
      break
    case 'react-next-ts':
      body.dependencies = { next: '^15.0.0', react: '^19.0.0', 'react-dom': '^19.0.0' }
      body.devDependencies = { '@types/react': '^19.0.0', typescript: '^5.9.0' }
      break
    case 'node-ts':
      body.devDependencies = { tsx: '^4.0.0', typescript: '^5.9.0', vitest: '^3.0.0' }
      break
    case 'nestjs':
      body.dependencies = {
        '@nestjs/common': '^11.0.0',
        '@nestjs/core': '^11.0.0',
        'reflect-metadata': '^0.2.0',
        rxjs: '^7.8.0',
      }
      body.devDependencies = { '@nestjs/cli': '^11.0.0', typescript: '^5.9.0' }
      break
    case 'python':
      break
    default:
      assertNever(options.preset)
  }
  return json(body)
}

function tsconfig(options: ProjectConfigOptions): string {
  switch (options.preset) {
    case 'vue-vite-ts':
      return json({
        compilerOptions: {
          target: 'ES2022',
          module: 'ESNext',
          moduleResolution: 'bundler',
          strict: true,
          jsx: 'preserve',
          lib: ['ES2022', 'DOM', 'DOM.Iterable'],
          skipLibCheck: true,
          noEmit: true,
        },
        include: ['src/**/*.ts', 'src/**/*.vue'],
      })
    case 'react-next-ts':
      return json({
        compilerOptions: {
          target: 'ES2022',
          lib: ['dom', 'dom.iterable', 'esnext'],
          allowJs: false,
          skipLibCheck: true,
          strict: true,
          noEmit: true,
          esModuleInterop: true,
          module: 'esnext',
          moduleResolution: 'bundler',
          resolveJsonModule: true,
          isolatedModules: true,
          jsx: 'preserve',
          incremental: true,
          plugins: [{ name: 'next' }],
        },
        include: ['next-env.d.ts', '**/*.ts', '**/*.tsx'],
        exclude: ['node_modules'],
      })
    case 'node-ts':
      return json({
        compilerOptions: {
          target: 'ES2022',
          module: options.packageType === 'module' ? 'NodeNext' : 'CommonJS',
          moduleResolution: options.packageType === 'module' ? 'NodeNext' : 'Node',
          strict: true,
          outDir: 'dist',
          rootDir: 'src',
          skipLibCheck: true,
        },
        include: ['src'],
      })
    case 'nestjs':
      return json({
        compilerOptions: {
          module: 'commonjs',
          declaration: true,
          removeComments: true,
          emitDecoratorMetadata: true,
          experimentalDecorators: true,
          target: 'ES2022',
          sourceMap: true,
          outDir: './dist',
          strict: true,
          skipLibCheck: true,
        },
      })
    case 'python':
      return json({ compilerOptions: { strict: true } })
    default:
      return assertNever(options.preset)
  }
}

function eslintConfig(options: ProjectConfigOptions): string {
  const vue = options.preset === 'vue-vite-ts'
  return `import js from '@eslint/js'
import tseslint from 'typescript-eslint'
${vue ? "import pluginVue from 'eslint-plugin-vue'\n" : ''}
export default tseslint.config(
  { ignores: ['dist/**', 'node_modules/**', '.next/**'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
${vue ? "  ...pluginVue.configs['flat/recommended'],\n" : ''}  {
    files: ['**/*.{ts,tsx,vue}'],
    languageOptions: {
      parserOptions: { projectService: true },
    },
  },
)
`
}

function prettier(): string {
  return json({
    semi: false,
    singleQuote: true,
    trailingComma: 'all',
    printWidth: 100,
  })
}

function gitignore(preset: ProjectPreset): string {
  const common = ['node_modules/', 'dist/', 'coverage/', '.env', '.env.*', '!.env.example', '.DS_Store']
  switch (preset) {
    case 'vue-vite-ts':
      return `${[...common, '.vite/'].join('\n')}\n`
    case 'react-next-ts':
      return `${[...common, '.next/', 'out/'].join('\n')}\n`
    case 'node-ts':
    case 'nestjs':
      return `${common.join('\n')}\n`
    case 'python':
      return `${['__pycache__/', '.venv/', 'venv/', '.pytest_cache/', '.mypy_cache/', '.env', '.env.*', '!.env.example', '.DS_Store'].join('\n')}\n`
    default:
      return assertNever(preset)
  }
}

function editorconfig(): string {
  return `root = true

[*]
charset = utf-8
end_of_line = lf
insert_final_newline = true
indent_style = space
indent_size = 2
`
}

function dockerfile(options: ProjectConfigOptions): string {
  const node = options.nodeVersion.trim() || '22'
  const python = options.pythonVersion.trim() || '3.12'
  switch (options.preset) {
    case 'vue-vite-ts':
      return `FROM node:${node}-alpine AS build
WORKDIR /app
COPY package.json ./
RUN npm install
COPY . .
RUN npm run build

FROM nginx:1.27-alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
`
    case 'react-next-ts':
      return `FROM node:${node}-alpine
WORKDIR /app
COPY package.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
`
    case 'node-ts':
    case 'nestjs':
      return `FROM node:${node}-alpine
WORKDIR /app
COPY package.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
`
    case 'python':
      return `FROM python:${python}-slim
WORKDIR /app
COPY pyproject.toml ./
RUN pip install --no-cache-dir .
COPY . .
CMD ["python", "-m", "app"]
`
    default:
      return assertNever(options.preset)
  }
}

function dockerignore(preset: ProjectPreset): string {
  switch (preset) {
    case 'python':
      return `.venv
__pycache__
.git
.env
`
    case 'vue-vite-ts':
    case 'react-next-ts':
    case 'node-ts':
    case 'nestjs':
      return `node_modules
dist
.git
.env
`
    default:
      return assertNever(preset)
  }
}

function ciWorkflow(options: ProjectConfigOptions): string {
  if (options.preset === 'python') {
    const python = options.pythonVersion.trim() || '3.12'
    return `name: CI
on:
  push:
  pull_request:
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: '${python}'
      - run: pip install -e '.[dev]'
      - run: pytest
`
  }
  const node = options.nodeVersion.trim() || '22'
  return `name: CI
on:
  push:
  pull_request:
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '${node}'
      - run: npm install
      - run: npm run lint --if-present
      - run: npm test --if-present
      - run: npm run build --if-present
`
}

function pyproject(options: ProjectConfigOptions): string {
  return `[project]
name = "${safeName(options.name)}"
version = "${options.version.trim() || '0.1.0'}"
description = "Projekt wygenerowany lokalnie w CurlySpare"
requires-python = ">=${options.pythonVersion.trim() || '3.12'}"
license = { text = "${options.license.trim() || 'MIT'}" }

[project.optional-dependencies]
dev = ["pytest", "ruff"]
`
}

export function generateProjectFiles(options: ProjectConfigOptions): GeneratedFile[] {
  const files: GeneratedFile[] = []
  if (options.files.packageJson) files.push({ path: 'package.json', content: packageJson(options) })
  if (options.files.tsconfig) files.push({ path: 'tsconfig.json', content: tsconfig(options) })
  if (options.files.eslint) files.push({ path: 'eslint.config.mjs', content: eslintConfig(options) })
  if (options.files.prettier) files.push({ path: '.prettierrc', content: prettier() })
  if (options.files.gitignore) files.push({ path: '.gitignore', content: gitignore(options.preset) })
  if (options.files.editorconfig) files.push({ path: '.editorconfig', content: editorconfig() })
  if (options.files.docker) {
    files.push({ path: 'Dockerfile', content: dockerfile(options) })
    files.push({ path: '.dockerignore', content: dockerignore(options.preset) })
  }
  if (options.files.ci) files.push({ path: '.github/workflows/ci.yml', content: ciWorkflow(options) })
  if (options.files.pyproject) files.push({ path: 'pyproject.toml', content: pyproject(options) })
  return files
}

export function defaultProjectOptions(preset: ProjectPreset = 'vue-vite-ts'): ProjectConfigOptions {
  return {
    preset,
    name: 'moj-projekt',
    version: '0.1.0',
    license: 'MIT',
    packageType: preset === 'nestjs' ? 'commonjs' : 'module',
    scriptsText: scriptsToText(defaultScripts(preset)),
    nodeVersion: '22',
    pythonVersion: '3.12',
    files: defaultToggles(preset),
  }
}
