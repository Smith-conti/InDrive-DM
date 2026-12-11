const url = process.argv[2] ?? 'http://127.0.0.1:4173/'
const deadline = Date.now() + 30000
while (Date.now() < deadline) {
  try {
    const response = await fetch(url)
    if (response.ok) {
      console.log(`OK ${response.status} ${url}`)
      process.exit(0)
    }
    console.log(`HTTP ${response.status} ${url}`)
  } catch (error) {
    console.log(`esperando: ${error.message}`)
  }
  await new Promise((resolve) => setTimeout(resolve, 1000))
}
console.error(`No respondio ${url}`)
process.exit(1)
