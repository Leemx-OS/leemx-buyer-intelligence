export const WEIGHTS = { need: 25, decisionMaker: 20, technicalFit: 20, budget: 15, verifiedContact: 10, remoteEligible: 10 } as const;
export type Signal = keyof typeof WEIGHTS;
export type Signals = Record<Signal, boolean>;
export const STAGES = ['research', 'qualified', 'contacted', 'replied', 'proposal', 'won', 'lost', 'closed'] as const;
export type Stage = typeof STAGES[number];
export const CLOSED = new Set<Stage>(['won','lost','closed']);
export type LeadInput = {company: string; name: string; email: string; source: string; evidence: string; offer: string; signals: Signals; budget?: number | null};
export function score(signals: Signals): number {return (Object.keys(WEIGHTS) as Signal[]).reduce((sum,k)=>sum+(signals[k]?WEIGHTS[k]:0),0);}
export function qualifies(s: Signals): boolean {return s.need && s.decisionMaker && s.technicalFit && s.verifiedContact && s.remoteEligible && score(s)>=80;}
export function normalizeEmail(value: unknown): string {if(typeof value!=='string') throw Error('Email is required');const e=value.trim().toLowerCase();if(e.length>254||!/^\S+@[^\s@]+\.[^\s@]+$/.test(e)||e.split('@').length!==2) throw Error('Invalid email');return e;}
function field(value: unknown, label: string, max: number, required=true): string {if(typeof value!=='string') throw Error(`${label} must be text`);const v=value.trim();if((required&&!v)||v.length>max)throw Error(`${label} must have ${required?'1':'0'} to ${max} characters`);return v;}
export function validateLead(raw: unknown): LeadInput {if(!raw||typeof raw!=='object')throw Error('Expected lead object');const x=raw as Record<string,unknown>;const s=x.signals as Signals;if(!s||typeof s!=='object'||Object.keys(WEIGHTS).some(k=>typeof s[k as Signal]!=='boolean'))throw Error('All six qualification signals must be boolean');const source=field(x.source,'Source URL',2048);let u:URL;try{u=new URL(source)}catch{throw Error('Source must be an absolute HTTP(S) URL')};if(!['https:','http:'].includes(u.protocol)||u.username||u.password)throw Error('Source must be HTTP(S) without credentials');let budget:null|number=null;if(x.budget!=null){if(typeof x.budget!=='number'||!Number.isFinite(x.budget)||x.budget<0||x.budget>1e8)throw Error('Budget must be a valid USD amount');budget=Math.round(x.budget*100)/100;}return {company:field(x.company,'Company',160),name:field(x.name,'Decision maker',160),email:normalizeEmail(x.email),source,evidence:field(x.evidence,'Evidence',4000),offer:field(x.offer,'Offer',2000),signals:Object.fromEntries(Object.keys(WEIGHTS).map(k=>[k,s[k as Signal]])) as Signals,budget};}
const TRANSITIONS: Record<Stage,Stage[]> = {research:['qualified','closed'],qualified:['contacted','research','closed'],contacted:['contacted','replied','closed'],replied:['proposal','lost','closed'],proposal:['won','lost','closed'],won:[],lost:[],closed:[]};
export function canTransition(from:Stage,to:Stage):boolean{return TRANSITIONS[from]?.includes(to)??false;}
export function addDays(iso:string,days:number):string{const d=new Date(iso);if(!Number.isFinite(d.getTime()))throw Error('Invalid date');d.setUTCDate(d.getUTCDate()+days);return d.toISOString();}
// Prevent spreadsheet formula execution when CSV is opened in desktop tools.
export function csvCell(value:unknown):string{let s=String(value??'');if(/^[\s]*[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"';}
