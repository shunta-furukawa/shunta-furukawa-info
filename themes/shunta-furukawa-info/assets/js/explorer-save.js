import {itemIds} from './room-items.js';
import {adventureCoins,AIR_COIN_Y} from './explorer-river.js';
import {SIGNS,SPAWN} from './explorer-physics.js';
import {WORLD_PATHS} from './explorer-paths.js';
const houses=[[0,12.5,3.12],[-26,3,2.5],[-26,-10,2.5],[-9,-27,3.12],[16,-20,5.72],[-10,-10,3.12],[19,18,2.6],[-10,10.5,3.12]];
const points=[[0,32],[0,30],[0,28]];
for(const route of WORLD_PATHS)for(const [x,z] of route.points){if(Math.hypot(x,z)>53||points.some(p=>Math.hypot(p[0]-x,p[1]-z)<2.8)||houses.some(([a,b,r])=>Math.hypot(a*1.6-x,b*1.6-z)<r+1)||SIGNS.some(s=>Math.hypot(s.x-x,s.z-z)<1))continue;points.push([x,z]);}
// Coins come in 1, 5 and 10. IDs are permanent: 0-100 keep their original places, 101-127 are
// scattered off the roads (beside studios, on the runway, at the tower, along the far edge).
const scattered=[[-4.73,18.04,.8,5],[-45.75,6.52,.8,5],[-45.75,-17.72,.8,5],[-16.36,-47.93,.8,5],[28.55,-39.13,.8,5],[-12.38,-19.62,.8,5],[33.65,32.05,.8,5],[-21.12,16.8,.8,5],[0,41,.8,5],[0,46,.8,5],[0,52,.8,10],[-14.66,10.57,.8,5],[-18.6,12.77,.8,5],[-16,12.8,AIR_COIN_Y,10],[16.93,46.51,.8,10],[47.81,12.81,.8,10],[37.92,-31.82,.8,10],[-40.55,28.39,.8,10],[-16.93,46.51,.8,10],[25,9.13,.8,5],[0,-11.2,AIR_COIN_Y,10],[48,-16,.8,5],[-34,-40,.8,5],[18,-26,.8,5],[14,-48,.8,5],[-26,34,.8,5],[34,-14,.8,5]];
const routeCoins=adventureCoins(points.slice(0,101).map(([x,z],id)=>({id,x,z})));
export const COINS=[...routeCoins.map(c=>({...c,value:c.id===2||c.y>2||(c.id>2&&c.id<77&&c.id%9===4)?5:1})),...scattered.map(([x,z,y,value],i)=>({id:routeCoins.length+i,x,z,y,value}))];
const valueOf=new Map(COINS.map(c=>[c.id,c.value]));
export const priceOf=id=>SIGNS.find(x=>x.id===id)?.cost??0;
export const earned=s=>s.coins.reduce((sum,id)=>sum+(valueOf.get(id)||0),0);
export const spent=s=>s.unlocked.reduce((sum,id)=>sum+priceOf(id),0);
// Exhibits opened under the old flat price of 3 keep their change as a bonus.
const legacyBonus=unlocked=>unlocked.reduce((sum,id)=>sum+Math.max(0,priceOf(id)-3),0);
export const blankSave=()=>({souvenirs:[],items:[],visited:[],unlocked:[],coins:[],bonus:0,econ:2,color:'#ff3b8d',position:{...SPAWN},yaw:Math.PI,updated:Date.now()});
export function normalizeSave(s){if(!s||typeof s!=='object')throw Error('Invalid save');const clean=blankSave();
 if(s.rooms && Number.isSafeInteger(s.rooms.played) && s.rooms.played>=0 && s.rooms.played<=8640000000000000){
  clean.rooms={played:s.rooms.played,independent:s.rooms.independent===true};
  if(['tutorial','lobby','career','works','skills','feed','playroom'].includes(s.rooms.room))clean.rooms.room=s.rooms.room;
 }
 clean.souvenirs=itemIds.filter(id=>Array.isArray(s.souvenirs)&&s.souvenirs.includes(id));for(const k of ['items','visited','unlocked'])clean[k]=[...new Set((Array.isArray(s[k])?s[k]:[]).filter(id=>SIGNS.some(x=>x.id===id)))];clean.coins=[...new Set((Array.isArray(s.coins)?s.coins:[]).filter(id=>Number.isInteger(id)&&id>=0&&id<COINS.length))];if(/^#[0-9a-f]{6}$/i.test(s.color))clean.color=s.color;if(Number.isFinite(s.position?.x)&&Number.isFinite(s.position?.z)&&Math.hypot(s.position.x,s.position.z)<=54)clean.position={x:s.position.x,z:s.position.z};if(Number.isFinite(s.yaw))clean.yaw=Math.atan2(Math.sin(s.yaw),Math.cos(s.yaw));if(Number.isFinite(s.updated))clean.updated=s.updated;clean.bonus=s.econ===2?(Number.isInteger(s.bonus)&&s.bonus>=0&&s.bonus<=65535?s.bonus:0):legacyBonus(clean.unlocked);if(earned(clean)+clean.bonus<spent(clean))throw Error('Invalid balance');return clean;}
export const balance=s=>earned(s)+(s.bonus||0)-spent(s);
// Versioned binary bitsets compress repeated IDs without an external codec.
export function encodeSave(value){const s=normalizeSave(value),bytes=new Uint8Array(s.souvenirs.length?38:34),d=new DataView(bytes.buffer);
 bytes[0]=s.souvenirs.length?3:2;
 if(bytes[0]===3)d.setUint32(34,s.souvenirs.reduce((bits,id)=>bits|1<<itemIds.indexOf(id),0));
 ['items','visited','unlocked'].forEach((k,i)=>d.setUint16(1+i*2,s[k].reduce((bits,id)=>bits|1<<SIGNS.findIndex(x=>x.id===id),0)));for(const id of s.coins)bytes[7+(id>>3)]|=1<<(id%8);const c=parseInt(s.color.slice(1),16);bytes[23]=c>>16;bytes[24]=c>>8;bytes[25]=c;d.setInt16(26,Math.round(s.position.x*100));d.setInt16(28,Math.round(s.position.z*100));d.setInt16(30,Math.round(s.yaw*1000));d.setUint16(32,s.bonus);return btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replaceAll('=','');}
export function decodeSave(text){if(![46,51].includes(text?.length)||!/^[A-Za-z0-9_-]+$/.test(text))throw Error('Invalid link');const bytes=Uint8Array.from(atob(text.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));if(![1,2,3].includes(bytes[0])||bytes.length!==(bytes[0]===3?38:34))throw Error('Unsupported save');const d=new DataView(bytes.buffer),s=blankSave();s.econ=bytes[0]>=2?2:1;s.bonus=bytes[0]>=2?d.getUint16(32):0;
 if(bytes[0]===3){
  const bits=d.getUint32(34);
  if(bits>=2**itemIds.length)throw Error('Unknown souvenir');
  s.souvenirs=itemIds.filter((_,index)=>bits&(1<<index));
 }
 ['items','visited','unlocked'].forEach((k,i)=>{const bits=d.getUint16(1+i*2);if(bits>>SIGNS.length)throw Error('Unknown item');s[k]=SIGNS.filter((_,j)=>bits&(1<<j)).map(x=>x.id);});s.coins=COINS.filter(x=>bytes[7+(x.id>>3)]&(1<<(x.id%8))).map(x=>x.id);s.color='#'+[bytes[23],bytes[24],bytes[25]].map(n=>n.toString(16).padStart(2,'0')).join('');s.position={x:d.getInt16(26)/100,z:d.getInt16(28)/100};s.yaw=d.getInt16(30)/1000;return normalizeSave(s);}
export function unlock(s,id){if(s.items.includes(id)||s.unlocked.includes(id))return true;if(!SIGNS.some(x=>x.id===id)||balance(s)<priceOf(id))return false;s.unlocked.push(id);return true;}
export function jumpStep(state,dt){if(state.phase==='ground')return state;if(state.phase==='launch'){const delay=state.delay-dt;return delay>0?{...state,delay}:{phase:'air',y:0,v:7.8};}if(state.phase==='land'){const delay=state.delay-dt;return delay>0?{...state,delay}:{phase:'ground',y:0,v:0};}const v=state.v-20*dt,y=state.y+v*dt;return y<=0?{phase:'land',y:0,v:0,delay:.16}:{phase:'air',y,v};}
