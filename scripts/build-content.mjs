import fs from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import matter from 'gray-matter'
import { marked } from 'marked'
import sanitizeHtml from 'sanitize-html'
import { parse } from 'yaml'
import { z } from 'zod'

const root = process.cwd()
const contentRoot = path.join(root, 'content', 'papers')
const dataRoot = path.join(root, 'data')
const generatedRoot = path.join(root, 'src', 'generated')
const publicRoot = path.join(root, 'public', 'paper-assets')

const relationTypeSchema = z.object({
  label: z.string().min(1),
  description: z.string().min(1),
  use_when: z.string().min(1),
  avoid_when: z.string().min(1),
  direction: z.enum(['directed', 'undirected']),
})

const dimensionSchema = z.object({
  label: z.string().min(1),
  description: z.string().min(1),
  prompt: z.string().min(1),
})

const publicUrl = z.string().url().regex(/^https?:\/\/[^\s<>]+$/)

export const paperSchema = z.object({
  id: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  short_title: z.string().min(2).max(20),
  title: z.string().min(5),
  authors: z.array(z.string().min(1)).min(1),
  year: z.number().int().min(1900).max(2100),
  date: z.preprocess(
    (value) => value instanceof Date ? value.toISOString().slice(0, 10) : value,
    z.string().regex(/^\d{4}-(0[1-9]|1[0-2])-01$/, "use YYYY-MM-01"),
  ),
  venue: z.string().min(1),
  paper_url: publicUrl,
  code_url: publicUrl.optional(),
  institutions: z.array(z.string().min(1)).min(1),
  primary_dimension: z.string().min(1),
  dimensions: z.array(z.string().min(1)).min(1),
  problems: z.array(z.string().min(1)).min(1),
  featured: z.boolean(),
  summary: z.string().min(20),
})

const relationSchema = z.object({
  from: z.string().min(1),
  to: z.string().min(1),
  type: z.string().min(1),
  dimension: z.string().min(1),
  description: z.string().min(20),
})

const institutionSchema = z.object({
  name: z.string().min(1),
  short_name: z.string().min(1),
  initials: z.string().min(1).max(5),
  website: publicUrl.optional(),
  logo: z.string().optional(),
  accent: z.string().regex(/^#[0-9a-fA-F]{6}$/),
})

async function readYaml(fileName) {
  return parse(await fs.readFile(path.join(dataRoot, fileName), 'utf8'))
}

async function listPaperFiles() {
  const entries = await fs.readdir(contentRoot, { withFileTypes: true })
  return entries
    .filter((entry) => entry.isDirectory() && entry.name !== '_template')
    .map((entry) => path.join(contentRoot, entry.name, 'index.md'))
}

function toErrorMessage(error) {
  if (error instanceof z.ZodError) {
    return error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`).join('; ')
  }
  return error instanceof Error ? error.message : String(error)
}

function sanitize(markdownHtml) {
  return sanitizeHtml(markdownHtml, {
    allowedTags: [
      'a', 'blockquote', 'br', 'code', 'em', 'h1', 'h2', 'h3', 'h4', 'hr',
      'img', 'li', 'ol', 'p', 'pre', 'strong', 'table', 'tbody', 'td', 'th',
      'thead', 'tr', 'ul', 'figure', 'figcaption',
    ],
    allowedAttributes: {
      a: ['href', 'name', 'target', 'rel'],
      img: ['src', 'alt', 'title', 'loading', 'width', 'height'],
      '*': ['class'],
    },
    allowedSchemes: ['http', 'https', 'mailto'],
  })
}

async function transformImages(tokens, paperId, paperDirectory, write) {
  const copyJobs = []
  marked.walkTokens(tokens, (token) => {
    if (token.type !== 'image' || typeof token.href !== 'string') return
    if (!token.href.startsWith('./images/')) return

    const relativeImage = path.normalize(token.href.slice(2))
    if (!relativeImage.startsWith(`images${path.sep}`) || relativeImage.includes(`..${path.sep}`)) {
      throw new Error(`${paperId}: image path must stay inside ./images/`)
    }
    const source = path.join(paperDirectory, relativeImage)
    const destinationRelative = path.join(paperId, relativeImage)
    const destination = path.join(publicRoot, destinationRelative)
    copyJobs.push(
      fs.access(source).catch(() => {
        throw new Error(`${paperId}: missing image asset ${token.href}`)
      }),
      write ? fs.mkdir(path.dirname(destination), { recursive: true }).then(() => fs.copyFile(source, destination)) : Promise.resolve(),
    )
    token.href = `paper-assets/${destinationRelative.split(path.sep).join('/')}`
  })
  await Promise.all(copyJobs)
}

export function validateGraph(ids, relations) {
  const neighbors = new Map([...ids].map(id => [id, []]))
  for (const { from, to } of relations) {
    neighbors.get(from).push(to)
    neighbors.get(to).push(from)
  }
  if (!neighbors.size) throw new Error('empty paper collection')
  const seen = new Set([neighbors.keys().next().value])
  for (const id of seen) {
    for (const neighbor of neighbors.get(id)) seen.add(neighbor)
  }
  const missing = [...neighbors.keys()].filter(id => !seen.has(id))
  if (missing.length || !relations.length) {
    throw new Error('Disconnected papers. Verify a substantive connection for ' + (missing.join(', ') || [...seen].join(', ')))
  }
}

const headings = ['Why it matters', 'Core method', 'Contributions', 'Strengths and limitations', 'What to improve', 'Connections']

export function validateSections(tokens, id, folders) {
  const sections = tokens.filter(t => t.type === 'heading' && t.depth === 2)
  if (sections.length !== headings.length || headings.some((text, i) => sections[i].text !== text)) {
    throw new Error(id + ': use the six headings in the paper template')
  }
  for (const [index, heading] of sections.entries()) {
    const end = sections[index + 1] ? tokens.indexOf(sections[index + 1]) : tokens.length
    const body = tokens.slice(tokens.indexOf(heading) + 1, end)
    if (!body.some(t => t.type === 'paragraph' || t.type === 'list')) {
      throw new Error(id + ': missing text in ' + heading.text)
    }
  }
  marked.walkTokens(tokens, token => {
    if (token.type !== 'link' || !token.href.startsWith('../')) return
    const match = token.href.match(/^\.\.\/([a-z0-9-]+)\/index\.md(?:#.*)?$/)
    if (!match || !folders.has(match[1]) || match[1] === id) {
      throw new Error(id + ': invalid sibling link ' + token.href)
    }
  })
}

export async function buildContent({ write = true } = {}) {
  const [taxonomy, institutions, relationsRaw] = await Promise.all([
    readYaml('taxonomy.yml'),
    readYaml('institutions.yml'),
    readYaml('relations.yml'),
  ])

  const relationTypes = z.record(relationTypeSchema).parse(taxonomy.relation_types)
  const dimensions = z.record(dimensionSchema).parse(taxonomy.dimensions)
  const institutionMap = z.record(institutionSchema).parse(institutions)
  const relations = z.array(relationSchema).parse(relationsRaw.relations)
  const paperFiles = await listPaperFiles()
  const papers = []
  const ids = new Set()
  const shortTitles = new Set()
  const titles = new Set()
  const urls = new Set()
  const folders = new Set(paperFiles.map(file => path.basename(path.dirname(file))))

  if (write) await fs.rm(publicRoot, { recursive: true, force: true })

  for (const paperFile of paperFiles) {
    const paperDirectory = path.dirname(paperFile)
    const paperId = path.basename(paperDirectory)
    const source = await fs.readFile(paperFile, 'utf8')
    const parsed = matter(source)
    let metadata
    try {
      metadata = paperSchema.parse(parsed.data)
    } catch (error) {
      throw new Error(`${paperId}: ${toErrorMessage(error)}`)
    }
    if (metadata.id !== paperId) throw new Error(`${paperId}: frontmatter id must match directory name`)
    if (!metadata.date.startsWith(`${metadata.year}-`)) {
      throw new Error(`${paperId}: year must match the publication date`)
    }
    if (ids.has(metadata.id)) throw new Error(`duplicate paper id: ${metadata.id}`)
    if (shortTitles.has(metadata.short_title.toLowerCase())) throw new Error(`duplicate short title: ${metadata.short_title}`)
    const title = metadata.title.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')
    const url = new URL(metadata.paper_url)
    const key = url.host === 'arxiv.org'
      ? url.pathname.replace(/^\/(abs|pdf)\//, '').replace(/(v\d+)?(\.pdf)?$/, '')
      : url.origin + url.pathname + url.search
    if (titles.has(title) || urls.has(key)) throw new Error(paperId + ': duplicate title or paper link')
    titles.add(title)
    urls.add(key)
    ids.add(metadata.id)
    shortTitles.add(metadata.short_title.toLowerCase())
    if (!institutionMap || metadata.institutions.some((id) => !institutionMap[id])) {
      throw new Error(`${paperId}: unknown institution in ${metadata.institutions.join(', ')}`)
    }
    if (!dimensions[metadata.primary_dimension]) throw new Error(`${paperId}: unknown primary dimension ${metadata.primary_dimension}`)
    if (metadata.dimensions.some((dimension) => !dimensions[dimension])) {
      throw new Error(`${paperId}: unknown dimension in ${metadata.dimensions.join(', ')}`)
    }

    if (!metadata.dimensions.includes(metadata.primary_dimension)) throw new Error(paperId + ': missing primary topic in dimensions')
    if (new Set(metadata.institutions).size !== metadata.institutions.length) throw new Error(paperId + ': repeated institution')
    const tokens = marked.lexer(parsed.content)
    validateSections(tokens, paperId, folders)
    await transformImages(tokens, metadata.id, paperDirectory, write)
    const bodyHtml = sanitize(marked.parser(tokens))
    papers.push({ ...metadata, body_html: bodyHtml })
  }

  const papersById = new Map(papers.map((paper) => [paper.id, paper]))
  const relationPairs = new Set()
  for (const relation of relations) {
    if (!ids.has(relation.from) || !ids.has(relation.to)) {
      throw new Error(`relation references unknown paper: ${relation.from} -> ${relation.to}`)
    }
    if (relation.from === relation.to) throw new Error(`paper cannot relate to itself: ${relation.from}`)
    const pair = [relation.from, relation.to].sort().join('::')
    if (relationPairs.has(pair)) throw new Error(`duplicate relation pair: ${relation.from} <-> ${relation.to}`)
    relationPairs.add(pair)
    if (!relationTypes[relation.type]) throw new Error(`unknown relation type: ${relation.type}`)
    if (!dimensions[relation.dimension]) throw new Error(`unknown relation dimension: ${relation.dimension}`)
    if (relationTypes[relation.type].direction === 'directed') {
      const fromPaper = papersById.get(relation.from)
      const toPaper = papersById.get(relation.to)
      if (fromPaper.date > toPaper.date) {
        throw new Error(`directed relation must run from earlier to later paper: ${relation.from} -> ${relation.to}`)
      }
    }
  }
  validateGraph(ids, relations)

  const generated = {
    version: 1,
    taxonomy: { relation_types: relationTypes, dimensions },
    institutions: institutionMap,
    relations,
    papers: papers.sort((a, b) => a.date.localeCompare(b.date) || a.short_title.localeCompare(b.short_title)),
  }
  if (write) {
    await fs.mkdir(generatedRoot, { recursive: true })
    await fs.writeFile(path.join(generatedRoot, 'content.json'), `${JSON.stringify(generated, null, 2)}\n`)
  }
  return generated
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const result = await buildContent()
    console.log(`Validated ${result.papers.length} papers, ${result.relations.length} relations, and ${Object.keys(result.institutions).length} institutions.`)
  } catch (error) {
    console.error(toErrorMessage(error))
    process.exitCode = 1
  }
}
