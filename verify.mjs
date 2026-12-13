import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'

const read = file => readFile(new URL(file, import.meta.url), 'utf8')
const entry = JSON.parse(await read('server.json'))
const endpoint = 'https://asworks.studio/api/mcp'
assert.deepEqual(entry.remotes, [{type:'streamable-http', url:endpoint}])
assert.equal(entry.packages.length, 1)
const [pkg] = entry.packages
assert.equal(pkg.registryType, 'npm')
assert.equal(pkg.identifier, '@asworks/mcp')
assert.equal(pkg.transport.type, 'stdio')
assert(pkg.environmentVariables.some(v => v.name === 'ASWORKS_MCP_TOKEN' && v.isSecret && !v.isRequired))
assert(pkg.environmentVariables.every(v => !v.isRequired && !v.value && !v.default))
const manifest = await fetch('https://registry.npmjs.org/@asworks%2fmcp/' + encodeURIComponent(pkg.version), {
  redirect: 'error', signal: AbortSignal.timeout(30000)
})
assert.equal(manifest.status, 200)
const published = await manifest.json()
assert.equal(published.mcpName, entry.name)
assert.equal(published.name, pkg.identifier)
assert.equal(published.version, pkg.version)
assert.equal(published.license, 'SEE LICENSE IN LICENSE')
for (const example of await readdir(new URL('examples/', import.meta.url))) {
  const text = await read('examples/' + example)
  assert(!/asw_mcp_|Bearer |access_token/i.test(text))
  if (example.endsWith('.toml')) {
    assert(text.includes('url = "' + endpoint + '"'))
    continue
  }
  const config = JSON.parse(text)
  const server = (config.servers || config.mcpServers).asworks
  if (example === 'claude-desktop.json') {
    assert.equal(server.command, 'npx')
    assert.deepEqual(server.args, ['--yes', pkg.identifier + '@' + pkg.version])
  }
  else assert.equal(server.url || server.httpUrl || server.serverUrl, endpoint)
}
async function call(method, params, id) {
  const response = await fetch(endpoint, {
    method: 'POST', redirect: 'error', signal: AbortSignal.timeout(30000),
    headers: {'Content-Type':'application/json', Accept:'application/json, text/event-stream'},
    body: JSON.stringify({jsonrpc:'2.0',method,params,id})
  })
  assert.equal(response.status, id ? 200 : 202)
  if (!id) return
  const message = await response.json()
  assert.equal(message.id, id)
  assert(message.result && !message.result.isError, method)
  return message.result
}
await call('initialize', {protocolVersion:'2025-03-26',capabilities:{},clientInfo:{name:'asworks-check',version:'1'}}, 1)
await call('notifications/initialized', {})
const response = await call('tools/list', {}, 2)
assert.deepEqual(response.tools.map(t=>t.name).sort(), ['compare_products','get_product_details','get_release_checksum','get_security_receipt','search_products'])
const result = await call('tools/call', {name:'search_products',arguments:{limit:1}}, 3)
assert(Array.isArray(result.structuredContent.products))
console.log('Examples parsed, public tools verified, catalogue query succeeded')
