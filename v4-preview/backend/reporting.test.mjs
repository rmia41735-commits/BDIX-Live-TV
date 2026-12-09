import {test} from 'node:test';import assert from 'node:assert/strict';import {createReportingClient,observePlayback} from './reporting.mjs';
const config={url:'https://example.supabase.co',key:'sb_publishable_test'};
test('rejects secret keys',()=>assert.throws(()=>createReportingClient({...config,key:'sb_secret_test'})));
test('rejects foreign host',()=>assert.throws(()=>createReportingClient({...config,url:'https://example.com'})));
test('requires session',async()=>{const c=createReportingClient(config);await assert.rejects(c.list(),/Sign in/);});
test('report sends only allowed fields',async()=>{let body;const c=createReportingClient({...config,fetcher:async(u,o)=>{body=JSON.parse(o.body);return new Response(JSON.stringify(u.includes('/token')?{access_token:'test',user:{}}:[]))}});await c.signIn('test@example.com','test');await c.report(' News ','Other');assert.deepEqual(body,{channel:'News',issue:'Other',details:''})});
test('monitor detaches',()=>{const v=new EventTarget();let n=0;const stop=observePlayback(v,()=>n++);v.dispatchEvent(new Event('playing'));stop();v.dispatchEvent(new Event('error'));assert.equal(n,1)});
