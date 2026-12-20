import fs from 'node:fs/promises'
import { buildContent } from './build-content.mjs'
import { updateReadme } from './readme-content.mjs'

const data = await buildContent({ write: false })
const readme = await fs.readFile('README.md', 'utf8')
let updated = updateReadme(readme, data.papers)
const [owner, repo] = (process.env.GITHUB_REPOSITORY ?? '').split('/')
if (process.env.GITHUB_ACTIONS && owner && repo) {
  const link = '<a href="https://' + owner.toLowerCase() + '.github.io/' + repo + '/"><strong>Website</strong></a> · '
  updated = updated.replace(/<!-- WEBSITE:START -->.*?<!-- WEBSITE:END -->/, '<!-- WEBSITE:START -->' + link + '<!-- WEBSITE:END -->')
}
await fs.writeFile('README.md', updated)
console.log(`Updated README with ${data.papers.length} papers.`)
