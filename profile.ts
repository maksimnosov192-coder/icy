export type IcyProfile={id:string;name:string;examDate:string;targetScore:number;currentScore:number|null;reason:string;startedAt:string}
const PROFILE_KEY='icy-profile-v1'
export function newProfileId(){return globalThis.crypto?.randomUUID?.()??`profile-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,14)}`}
export function readProfile():IcyProfile|null{try{const p=JSON.parse(localStorage.getItem(PROFILE_KEY)||'null');if(p&&typeof p.name==='string'&&p.name.trim()&&typeof p.examDate==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(p.examDate)&&typeof p.targetScore==='number'&&(p.currentScore===null||typeof p.currentScore==='number')){if(typeof p.id!=='string'||!p.id){p.id=newProfileId();for(const key of ['icy-saved-words-v1','icy-vocab-details-v1','icy-vocab-progress-v1']){const legacy=localStorage.getItem(key);if(legacy!==null)localStorage.setItem(`${key}:profile:${p.id}`,legacy)}localStorage.setItem(PROFILE_KEY,JSON.stringify(p))}return p}}catch{}return null}
export function saveProfile(profile:IcyProfile){localStorage.setItem(PROFILE_KEY,JSON.stringify(profile))}
export function profileStorageKey(key:string){const profile=readProfile();return `${key}:profile:${profile?.id??'anonymous'}`}
export function localDate(d=new Date()){const y=d.getFullYear(),m=String(d.getMonth()+1).padStart(2,'0'),day=String(d.getDate()).padStart(2,'0');return `${y}-${m}-${day}`}
export function parseDate(value:string){const [y,m,d]=value.split('-').map(Number);return new Date(y,m-1,d)}
export function formatDate(value:string){const d=parseDate(value);return Number.isNaN(d.getTime())?'—':d.toLocaleDateString('ru',{day:'numeric',month:'long'})}
