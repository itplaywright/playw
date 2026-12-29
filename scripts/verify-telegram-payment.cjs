const assert = require('node:assert/strict')
const fs = require('node:fs')
const ts = require('typescript')
function load(file, mocks = {}) {
    const m = { exports: {} }
    new Function('require','exports','module',ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText)(name=>Object.hasOwn(mocks,name)?mocks[name]:require(name),m.exports,m)
    return m.exports
}
const auth = load('src/lib/telegram-auth.ts')
const schema = { users:{ id:'id' }, products:{id:'id'}, payments:{}, supportConversations:{}, supportMessages:{} }
let product={id:1, isActive:true, grantedRoleId:2, price:600000, currency:'UAH', type:'course'}, user={id:'test-user',isBlocked:false}
const receipts = new Map(), calls=[]
let grants=0, tracked=0, failGrant=false, transactions=0
let queue=Promise.resolve()
const db={
    query:{products:{findFirst:async()=>product},users:{findFirst:async()=>user}},
    transaction: fn=>{
        const work=queue.then(async()=>{
            transactions++
            let payment, granted=false
            const tx={
                insert:()=>({values:async val=>{if(receipts.has(val.telegramApprovalKey))throw {cause:{code:'ER_DUP_ENTRY'}};payment=val}}),
                update:()=>({set:()=>({where:async()=>{if(failGrant)throw Error('simulated transaction failure');granted=true}})})
            }
            await fn(tx)
            if(payment)receipts.set(payment.telegramApprovalKey,payment)
            if(granted)grants++
        })
        queue=work.catch(()=>{})
        return work
    },
}
const prior={...process.env}, oldFetch=global.fetch, oldError=console.error
Object.assign(process.env,{TELEGRAM_WEBHOOK_SECRET:'mock',TELEGRAM_BOT_TOKEN:'mock',TELEGRAM_ADMIN_CHAT_ID:'-100',TELEGRAM_ADMIN_USER_ID:'123'})
global.fetch=async (url,opts)=>{calls.push([url.split('/').at(-1),JSON.parse(opts.body)]);return Response.json({ok:true})}
const route=load('src/app/api/telegram/webhook/route.ts',{
    '@/lib/telegram-auth':auth,'@/lib/track-conversion':{trackConversion:async()=>{tracked++}},
    '@/db':{db},'@/db/schema':schema,'drizzle-orm':{eq:(...args)=>args},
    'next/server':{NextResponse:Object.assign(Response,{json:Response.json})}
}).POST
function req(message=42,from=123,secret='mock',data='approve_buy_1_test-user') {
    return new Request('https://example.test',{method:'POST',headers:{'X-Telegram-Bot-Api-Secret-Token':secret},body:JSON.stringify({callback_query:{id:'test-callback',data,from:{id:from},message:{message_id:message,chat:{id:-100},text:'Mock payment'}}})})
}
;(async()=>{
    assert.equal(auth.telegramApprovalKey('-100',42),'telegram:-100:42')
    assert.equal(auth.telegramApprovalKey('-100',null),null)
    assert.equal((await route(req(42,123,'wrong'))).status,403)
    assert.equal((await route(req(42,456))).status,200)
    assert.equal((await route(req(null))).status,200)
    assert.equal(transactions,0)
    const responses=await Promise.all([route(req()),route(req())])
    assert(responses.every(x=>x.status===200))
    assert.equal(receipts.size,1);assert.equal(grants,1);assert.equal(tracked,1)
    assert.equal(receipts.values().next().value.amount,600000)
    failGrant=true;console.error=()=>{}
    assert.equal((await route(req(43))).status,500)
    assert.equal(receipts.size,1);assert.equal(grants,1);assert.equal(tracked,1)
    failGrant=false;console.error=oldError
    assert.equal((await route(req(43))).status,200)
    assert.equal(receipts.size,2);assert.equal(grants,2);assert.equal(tracked,2)
    product.isActive=false
    assert.equal((await route(req(44))).status,200)
    assert.equal(receipts.size,2)
    product.isActive=true;user.isBlocked=true
    assert.equal((await route(req(45))).status,200)
    assert.equal(receipts.size,2)
    console.log('PASS: unauthorized/malformed callbacks, concurrent duplicate approval, rollback and retry, inactive product, blocked user; no real DB or Telegram calls')
})().catch(e=>{console.error=e=>oldError(e);oldError(e);process.exitCode=1}).finally(()=>{
    global.fetch=oldFetch;console.error=oldError
    for(const key of ['TELEGRAM_WEBHOOK_SECRET','TELEGRAM_BOT_TOKEN','TELEGRAM_ADMIN_CHAT_ID','TELEGRAM_ADMIN_USER_ID'])prior[key]===undefined?delete process.env[key]:process.env[key]=prior[key]
})
