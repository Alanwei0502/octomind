import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import subsetFont from 'subset-font'

const root = join(import.meta.dirname, '..')
const source = join(root, 'src')
const output = join(source, 'generated')
const ASCII = String.fromCharCode(...Array.from({ length: 95 }, (_, i) => i + 32))

const files = await readdir(source, { recursive: true })
const codeFiles = files.filter((file) => /\.tsx?$/.test(file))
const texts = await Promise.all(codeFiles.map((file) => readFile(join(source, file), 'utf8')))
const characters = [...new Set(ASCII + texts.join(''))].join('')

const font = await readFile(join(root, 'assets/fonts/Cubic_11.ttf'))
const subset = await subsetFont(font, characters, { targetFormat: 'woff2' })
await mkdir(output, { recursive: true })
await writeFile(join(output, 'cubic-11.woff2'), subset)
console.log(`像素字型：${characters.length} 個字，${Math.round(subset.length / 1024)} KB`)
