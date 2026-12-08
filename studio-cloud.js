import {createClient} from 'https://esm.sh/@supabase/supabase-js@2';
import {URL as endpoint,KEY} from './config.js';
const status=t=>document.getElementById('cloudStatus').textContent=t;
const sel=document.getElementById('channelCloud');
let db, channels=[], active=null;
try{db=createClient(endpoint,KEY)}catch(e){status(e.message)}
async function refresh(){active=null;sel.replaceChildren();const {data,error}=await db.from('channels').select('id,name,state');if(error)throw error;channels=data;for(const c of data){const o=document.createElement('option');o.value=c.id;o.textContent=c.name;sel.append(o)}if(data.length)await window.cloudSelect();else status('Nenhum canal autorizado. Configure a associação no SQL.');}
window.cloudLogin=async()=>{try{const {error}=await db.auth.signInWithPassword({email:document.getElementById('emailCloud').value,password:document.getElementById('passCloud').value});if(error)throw error;document.getElementById('passCloud').value='';await refresh()}catch(e){status(e.message)}};
window.cloudLogout=async()=>{await db.auth.signOut();active=null;channels=[];sel.replaceChildren();status('Desconectado')};
window.cloudSelect=async()=>{try{const {data,error}=await db.from('channels').select('id,name,state').eq('id',sel.value).single();if(error)throw error;active=data.id;state=valid(data.state)?data.state:structuredClone(defaults);resetForm();load();localPublish();status('Canal carregado: '+data.name)}catch(e){active=null;status(e.message)}};
window.publish=async()=>{try{if(!active)throw Error('Entre e selecione um canal.');fields.forEach(k=>state[k]=$(k).value);if(!valid(state))throw Error('Configuração inválida');const {error}=await db.from('channels').update({state}).eq('id',active).select('id').single();if(error)throw error;localPublish();status('Publicado na nuvem')}catch(e){status(e.message)}};
window.cmd=async action=>{try{if(!active)throw Error('Selecione um canal');const {error}=await db.from('channels').update({command:{action,id:crypto.randomUUID(),time:Date.now()}}).eq('id',active).select('id').single();if(error)throw error;localCmd(action);status('Comando enviado')}catch(e){status(e.message)}};
window.copyPlayer=async()=>{if(!active)return status('Selecione um canal');const u=new globalThis.URL('index.html',location.href);u.searchParams.set('channel',active);try{await navigator.clipboard.writeText(u.href);status('Link copiado')}catch{prompt('Link da TV',u.href)}};
if(db){const {data}=await db.auth.getSession();if(data.session)refresh().catch(e=>status(e.message));else status('Entre com seu usuário Supabase.');}
