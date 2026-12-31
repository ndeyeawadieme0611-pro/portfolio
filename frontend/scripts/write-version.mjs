// Écrit dist/version.json après le build : la CI y lit le commit réellement en ligne.
// RENDER_GIT_COMMIT est fourni par Render ; ailleurs, la version est « dev ».
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const version = process.env.RENDER_GIT_COMMIT?.slice(0, 7) ?? 'dev'
writeFileSync(
  fileURLToPath(new URL('../dist/version.json', import.meta.url)),
  `${JSON.stringify({ version })}\n`,
)
console.log(`version.json généré : ${version}`)
