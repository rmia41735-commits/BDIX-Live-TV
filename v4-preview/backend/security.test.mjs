import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createReportingClient} from './reporting.mjs';
const config={url:'https://example.supabase.co',key:'sb_publishable_test'};
function mock(handler){return createReportingClient({...config,fetcher:async(u,o)=>u.includes('/token')?new Response(JSON.stringify({access_token:'test',user:{}})):handler(u,o)});}
test('rejects insecure endpoint',()=>assert.throws(()=>createReportingClient({...config,url:'http://example.supabase.co'})));
test('logout clears session even on network error',async()=>{const c=mock(()=>{throw Error('network')});await c.signIn('test@example.com','test');await assert.rejects(c.signOut());await assert.rejects(c.list(),/Sign in/)});
test('denied update fails closed',async()=>{const c=mock(()=>new Response('[]'));await c.signIn('test@example.com','test');await assert.rejects(c.resolve('12345678-1234-1234-1234-123456789abc','Resolved'),/denied/)});
test('rejects invalid status',async()=>{const c=mock(()=>{throw Error('unexpected request')});await c.signIn('test@example.com','test');assert.throws(()=>c.resolve('12345678-1234-1234-1234-123456789abc','invalid'),/Invalid update/)});
test('authenticated request carries bearer token',async()=>{const c=mock((u,o)=>{assert.equal(o.headers.Authorization,'Bearer test');return new Response('[]')});await c.signIn('test@example.com','test');await c.list()});
