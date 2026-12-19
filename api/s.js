// Short links for shared Sensory Logs.
//   POST /api/s  {code}  -> {id, url}   stores the share code in Vercel Blob (store "v60-share-links")
//   GET  /s/<id>          -> 302 to /#share/<code>  (rewrite in vercel.json)
// The id is derived from the content, so sharing the same note twice gives the same link.
import { createHash } from 'node:crypto'
import { head, put } from '@vercel/blob'
import { inflateSync, strFromU8 } from 'fflate'

const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET,POST,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' }
const ALPHA = 'abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', ...CORS } })

function idFor(code) {
  const h = createHash('sha256').update(code).digest()
  let id = ''
  for (let i = 0; i < 8; i++) id += ALPHA[h[i] % ALPHA.length]
  return id
}

function valid(code) {
  if (typeof code !== 'string' || code.length < 20 || code.length > 12000 || !/^[A-Za-z0-9_-]+$/.test(code)) return false
  try {
    const b = Buffer.from(code.replace(/-/g, '+').replace(/_/g, '/'), 'base64')
    const p = JSON.parse(strFromU8(inflateSync(new Uint8Array(b))))
    return p && p.v === 1 && p.log && typeof p.log.coffeeName === 'string'
  } catch {
    return false
  }
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS })
}

export async function POST(request) {
  let code
  try { ({ code } = await request.json()) } catch { return json({ error: 'bad json' }, 400) }
  if (!valid(code)) return json({ error: 'invalid share code' }, 400)
  const id = idFor(code)
  await put(`s/${id}.txt`, code, { access: 'public', addRandomSuffix: false, allowOverwrite: true, contentType: 'text/plain' })
  const origin = new URL(request.url).origin
  return json({ id, url: `${origin}/s/${id}` })
}

export async function GET(request) {
  const url = new URL(request.url)
  const id = url.searchParams.get('id') || ''
  if (!/^[A-Za-z0-9]{8}$/.test(id)) return Response.redirect(`${url.origin}/#log`, 302)
  try {
    const meta = await head(`s/${id}.txt`)
    const code = (await (await fetch(meta.url)).text()).trim()
    if (url.searchParams.has('json')) return json({ code })
    return new Response(null, { status: 302, headers: { Location: `${url.origin}/#share/${code}`, 'Cache-Control': 'public, max-age=86400' } })
  } catch {
    if (url.searchParams.has('json')) return json({ error: 'not found' }, 404)
    return new Response(null, { status: 302, headers: { Location: `${url.origin}/#share/notfound` } })
  }
}
