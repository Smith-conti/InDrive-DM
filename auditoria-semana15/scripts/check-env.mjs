import { existsSync } from 'node:fs'
import { execSync } from 'node:child_process'

const candidates = [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  `${process.env.LOCALAPPDATA}/Google/Chrome/Application/chrome.exe`,
  `${process.env.LOCALAPPDATA}/ms-playwright`,
]

for (const path of candidates) {
  console.log(`${existsSync(path) ? 'OK  ' : 'NO  '} ${path}`)
}

for (const cmd of ['npx playwright --version', 'npx lighthouse --version']) {
  try {
    console.log(`\n$ ${cmd}\n${execSync(cmd, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()}`)
  } catch (error) {
    console.log(`\n$ ${cmd}\nFALLO: ${error.message.split('\n')[0]}`)
  }
}
