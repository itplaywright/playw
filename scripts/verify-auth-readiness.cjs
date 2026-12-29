const assert = require('node:assert/strict')
const fs = require('node:fs')
const ts = require('typescript')
const original = { SMTP_USER: process.env.SMTP_USER, SMTP_PASSWORD: process.env.SMTP_PASSWORD }
const load = (file, mocks = {}) => {
    const module = { exports: {} }
    new Function('require', 'module', 'exports', ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true } }).outputText)(
        name => Object.hasOwn(mocks, name) ? mocks[name] : require(name), module, module.exports,
    )
    return module.exports
}
const input = load('src/lib/auth-input.ts')
const request = body => new Request('https://app.example.test', { method: 'POST', body: JSON.stringify(body) })
const schema = { users: { email: 'email', id: 'id' }, verificationTokens: { identifier: 'identifier', token: 'token' } }
const fake = { user: null, token: null, inserts: [], writes: 0, dbCalls: 0, mail: null, emailSent: true }
const db = {
    query: {
        users: { findFirst: async () => { fake.dbCalls++; return fake.user } },
        verificationTokens: { findFirst: async () => fake.token && { expires: new Date(Date.now() + 60000) } },
    },
    insert: table => ({ values: async data => { fake.inserts.push(data); if (table === schema.verificationTokens) fake.token = data.token } }),
    delete: () => ({ where: async () => { const affectedRows = fake.token ? 1 : 0; fake.token = null; return [{ affectedRows }] } }),
    update: () => ({ set: () => ({ where: async () => { fake.writes++ } }) }),
    transaction: fn => fn(db),
}
const mocks = {
    '@/db': { db }, '@/db/schema': schema, '@/lib/auth-input': input,
    'drizzle-orm': { eq: (...args) => args, and: (...args) => args },
    'next/server': { NextResponse: { json: (body, options) => Response.json(body, options) } },
    '@/lib/site-url': { siteOrigin: 'https://app.example.test' },
    '@/lib/email': { sendPasswordResetEmail: async data => { fake.mail = data; return fake.emailSent } },
    '@/lib/track-conversion': { trackConversion: async () => {} },
    bcryptjs: { hash: async password => 'mock-hash-' + password },
}
const forgot = load('src/app/api/auth/forgot-password/route.ts', mocks).POST
const reset = load('src/app/api/auth/reset-password/route.ts', mocks).POST
const register = load('src/app/api/auth/register/route.ts', mocks).POST
;(async () => {
    assert.equal(input.normalizedEmail('  QA@Example.Test '), 'qa@example.test')
    assert.equal(input.normalizedEmail('invalid'), null)
    assert(!input.validNewPassword('short'))
    assert(!input.validNewPassword('а'.repeat(37)))
    assert(input.validNewPassword('а'.repeat(36)))
    delete process.env.SMTP_USER; delete process.env.SMTP_PASSWORD
    const result = await forgot(request({ email: 'qa@example.test' }))
    assert.equal(result.status, 503); assert.equal(fake.dbCalls, 0)
    assert(!('devResetLink' in await result.json()))
    process.env.SMTP_USER = 'mock'; process.env.SMTP_PASSWORD = 'mock'
    const unknown = await forgot(request({ email: 'unknown@example.test' }))
    assert.deepEqual(await unknown.json(), { success: true })
    fake.user = { id: 'fixture', firstName: 'QA' }
    const known = await forgot(request({ email: '  QA@Example.Test ', locale: '../bad' }))
    assert.deepEqual(await known.json(), { success: true })
    assert.equal(fake.mail.toEmail, 'qa@example.test')
    assert.match(fake.mail.resetLink, /^https:\/\/app\.example\.test\/uk\/reset-password\?token=/)
    const token = fake.token
    const responses = await Promise.all([reset(request({ email: 'qa@example.test', token, newPassword: 'new-pass1' })), reset(request({ email: 'qa@example.test', token, newPassword: 'new-pass2' }))])
    assert.deepEqual(responses.map(x => x.status).sort(), [200, 400])
    assert.equal(fake.writes, 1)
    fake.emailSent = false
    assert.deepEqual(await (await forgot(request({ email: 'qa@example.test' }))).json(), { success: true })
    assert.equal(fake.token, null)
    const before = fake.dbCalls
    assert.equal((await register(request({ email: 'invalid', password: 'password' }))).status, 400)
    assert.equal((await register(request({ email: 'qa@example.test', password: 'tiny' }))).status, 400)
    assert.equal(fake.dbCalls, before)
    fake.user = null
    assert.equal((await register(request({ email: '  QA@Example.Test ', password: 'password', firstName: ' QA ' }))).status, 200)
    assert.equal(fake.inserts.at(-1).email, 'qa@example.test')
    assert.equal(fake.inserts.at(-1).firstName, 'QA')
    console.log('PASS: input validation, registration, reset responses, mail failure, one-time concurrent token use')
})().catch(e => { console.error(e); process.exitCode = 1 }).finally(() => {
    for (const [key, value] of Object.entries(original)) value === undefined ? delete process.env[key] : process.env[key] = value
})
