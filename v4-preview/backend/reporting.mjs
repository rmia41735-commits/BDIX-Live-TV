// In-memory sessions only; never supply a secret/service-role key.
export function createReportingClient({url,key,fetcher=fetch}){
 const base=new URL(url);if(base.protocol!=='https:'||!base.hostname.endsWith('.supabase.co')||base.username||base.password||base.pathname!=='/'||base.search||base.hash)throw Error('Invalid Supabase URL');
 if(!key.startsWith('sb_publishable_'))throw Error('Publishable key required');
 let token=null;
 async function request(path,method='GET',body,authenticated=true){
 if(authenticated&&!token)throw Error('Sign in required');
 const r=await fetcher(base.origin+path,{method,headers:{apikey:key,...(authenticated?{Authorization:'Bearer '+token}:{}),'Content-Type':'application/json',Prefer:'return=representation'},...(body===undefined?{}:{body:JSON.stringify(body)}),signal:AbortSignal.timeout(15000)});
 if(!r.ok)throw Error('Request failed ('+r.status+')');return r.status===204?null:r.json();
 }
 return {
 async signIn(email,password){token=null;const result=await request('/auth/v1/token?grant_type=password','POST',{email,password},false);if(!result.access_token)throw Error('Invalid session');token=result.access_token;return result.user;},
 async signOut(){try{if(token)await request('/auth/v1/logout','POST')}finally{token=null}},
 list(){return request('/rest/v1/v4_reports?select=*&order=created_at.desc&limit=100')},
 report(channel,issue,details=''){return request('/rest/v1/v4_reports','POST',{channel:channel.trim(),issue,details})},
 resolve(id,status){if(!/^[0-9a-f-]{36}$/i.test(id)||!['Open','Resolved'].includes(status))throw Error('Invalid update');return request('/rest/v1/v4_reports?id=eq.'+id,'PATCH',{status}).then(rows=>{if(!rows?.length)throw Error('Update denied or missing');return rows})}
 };
}
export function observePlayback(video,emit){
 const events={playing:'playing',waiting:'buffering',stalled:'stalled',error:'error',ended:'ended'};
 const handlers=Object.entries(events).map(([event,state])=>{const handler=()=>emit({state,at:new Date().toISOString()});video.addEventListener(event,handler);return [event,handler]});
 return ()=>handlers.forEach(([event,handler])=>video.removeEventListener(event,handler));
}