import { access, cp, mkdir, rm } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const releaseRoot = resolve(root, 'dist/docs')

const releaseProjects = [
  {
    name: 'design-system',
    sourceDir: resolve(root, 'projects/design-system/dist/docs'),
    targetDir: releaseRoot,
    mountPath: '/',
  },
  {
    name: 'application-demo',
    sourceDir: resolve(root, 'projects/application-demo/dist/application-demo'),
    targetDir: resolve(releaseRoot, 'demo'),
    mountPath: '/demo/',
  },
]

for (const item of releaseProjects) {
  try {
    await access(item.sourceDir)
  } catch {
    throw new Error(`Missing build output for "${item.name}": ${item.sourceDir}`)
  }
}

await rm(releaseRoot, { recursive: true, force: true })
await mkdir(releaseRoot, { recursive: true })

for (const item of releaseProjects) {
  await mkdir(item.targetDir, { recursive: true })
  await cp(item.sourceDir, item.targetDir, { recursive: true })
  console.log(`assembled ${item.name} (${item.mountPath}): ${item.sourceDir} -> ${item.targetDir}`)
}
