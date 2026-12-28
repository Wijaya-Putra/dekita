// Fetches the translator of "How do I say…?" (ADR 0007) from Mozilla into public/translator/<version>/, for the site to serve: npm run translator-files.
// `npm run build` runs it first. The files, their addresses and their hashes are pinned in translatorFiles.json; a file with another hash stops the build.
// Each file is stored as gzip, because every browser can unpack that and Mozilla's zstd only some.
import { createHash } from 'node:crypto'
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { gunzipSync, gzipSync, zstdDecompressSync } from 'node:zlib'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const TRIES = 3

const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex')

async function download(url) {
  for (let tried = 1; ; tried++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(180_000) })
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      return Buffer.from(await response.arrayBuffer())
    } catch (error) {
      if (tried === TRIES) throw new Error(`${url} did not download: ${error.message}`, { cause: error })
    }
  }
}

function checkHash(what, bytes, expected) {
  const found = sha256(bytes)
  if (found !== expected) throw new Error(`${what} has the wrong SHA-256.\n  expected ${expected}\n  found    ${found}`)
}

/** Whether the stored file unpacks to the pinned content. */
async function isRight(path, { sha256: expected }) {
  try {
    return sha256(gunzipSync(await readFile(path))) === expected
  } catch {
    return false
  }
}

/** Puts every file into the folder as <name>.gz and gives the names of the ones that it had to fetch. */
export async function fetchTranslatorFiles(files, folder, get = download) {
  await mkdir(folder, { recursive: true })
  const fetched = await Promise.all(
    files.map(async (file) => {
      const path = join(folder, `${file.name}.gz`)
      if (await isRight(path, file)) return null
      const packed = await get(file.url)
      if (file.packedSha256) checkHash(`${file.name} (packed)`, packed, file.packedSha256)
      const bytes = file.packedSha256 ? zstdDecompressSync(packed) : packed
      checkHash(file.name, bytes, file.sha256)
      const gzip = gzipSync(bytes, { level: 9 })
      // The page tells the learner the size of the download before it starts, so the pinned size must stay true.
      if (Math.abs(gzip.length - file.gzipBytes) > file.gzipBytes * 0.02) throw new Error(`${file.name}.gz has ${gzip.length} bytes, but translatorFiles.json says ${file.gzipBytes}.`)
      // Renamed when complete, so a stopped run leaves no half file under the real name.
      await writeFile(`${path}.part`, gzip)
      await rename(`${path}.part`, path)
      return file.name
    }),
  )
  return fetched.filter(Boolean)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { version, files } = JSON.parse(await readFile(join(root, 'src/features/how-do-i-say/translatorFiles.json'), 'utf8'))
  const fetched = await fetchTranslatorFiles(files, join(root, 'public/translator', version))
  console.log(`Translator ${version}: ${fetched.length ? `fetched ${fetched.join(', ')}` : 'all files are already right'}`)
}
