import { spawn } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const rootDir = path.resolve(__dirname, '..')

const viteBin = path.join(rootDir, 'node_modules', 'vite', 'bin', 'vite.js')
const serverScript = path.join(rootDir, 'server.js')
const extraViteArgs = process.argv.slice(2)

const serverProc = spawn(process.execPath, [serverScript], {
  cwd: rootDir,
  stdio: 'inherit',
  env: process.env,
})

const viteProc = spawn(process.execPath, [viteBin, ...extraViteArgs], {
  cwd: rootDir,
  stdio: 'inherit',
  env: process.env,
})

let shuttingDown = false

function shutdown(exitCode = 0) {
  if (shuttingDown) return
  shuttingDown = true

  if (!serverProc.killed) serverProc.kill()
  if (!viteProc.killed) viteProc.kill()
  process.exit(exitCode)
}

serverProc.on('exit', (code) => {
  if (!shuttingDown && code && code !== 0) {
    console.error(`[dev] server.js exited with code ${code}`)
    shutdown(code)
  }
})

viteProc.on('exit', (code) => {
  if (!shuttingDown) {
    shutdown(code ?? 0)
  }
})

process.on('SIGINT', () => shutdown(0))
process.on('SIGTERM', () => shutdown(0))
