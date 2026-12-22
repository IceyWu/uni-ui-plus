import { readFileSync, writeFileSync } from 'node:fs'

const check = process.argv.includes('--check')
const manifestPaths = ['src/uni_modules/uni-ui-plus/package.json', 'docs/package.json']
const manifestUrl = (path: string) => new URL(`../${path}`, import.meta.url)
const readManifest = (path: string) => JSON.parse(readFileSync(manifestUrl(path), 'utf8'))
const { version } = readManifest('package.json')
if (typeof version !== 'string' || !version) {
  throw new Error('Missing version in root package.json')
}

const mismatches: string[] = []
for (const path of manifestPaths) {
  const manifest = readManifest(path)
  if (manifest.version === version) {
    continue
  }

  if (check) {
    mismatches.push(`${path}: expected ${version}, found ${manifest.version ?? '(missing)'}`)
  } else {
    manifest.version = version
    writeFileSync(manifestUrl(path), `${JSON.stringify(manifest, null, 2)}\n`)
  }
}

// uni-app's manifest allows comments. Replace just the version value to preserve them.
const appPath = 'src/manifest.json'
const appManifest = readFileSync(manifestUrl(appPath), 'utf8')
const versionNamePattern = /^([ \t]*"versionName"[ \t]*:[ \t]*)"([^"\r\n]+)"(?=[ \t]*[,}])/gm
const versionNames = [...appManifest.matchAll(versionNamePattern)]
if (versionNames.length !== 1) {
  throw new Error('Expected exactly one versionName in src/manifest.json')
}

const [, , versionName] = versionNames[0]
if (versionName !== version) {
  if (check) {
    mismatches.push(`${appPath} versionName: expected ${version}, found ${versionName}`)
  } else {
    writeFileSync(
      manifestUrl(appPath),
      appManifest.replace(versionNamePattern, (_, key) => key + JSON.stringify(version))
    )
  }
}

if (mismatches.length > 0) {
  console.error(mismatches.join('\n'))
  console.error('Run pnpm sync:version and commit the regenerated manifests.')
  process.exitCode = 1
} else {
  console.log(`Package versions agree: ${version}`)
}
