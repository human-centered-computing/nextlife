import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { I18nService } from '../../core/i18n/i18n.service';
import { NCT_TRANSLATIONS } from './nextcontribution.translations';
export interface Segment {actorId:string;actorType:string;role:string;workSegment:string;humanAuthorshipDeclared:boolean;aiProvider:string;aiModelVersion:string;}
export interface Anchor {snapshotNumber:number;status:string;commitment:string;transactionId:number|null;receiptJson:string|null;proofVerified:boolean;}
export interface Contribution {
 contributionId:string;eventId:string;projectId:string;title:string;taskId:string;artifactId:string;revisionId:string;uploaderActorId:string;verificationStatus:string;recordedAt:string;
 contributors:Segment[];aiAssisted:boolean;effort:Record<string,unknown>;contribution:Record<string,unknown>;humanBenefit:Record<string,unknown>;
 reviews:Record<string,unknown>[];corrections:Record<string,unknown>[];ledgerAnchors:Anchor[];
}
interface Ledger {anchors:Anchor[];integrity:{integrityAnchored:boolean;proofVerified:boolean;status:string};}
@Component({selector:'nl-nextcontribution-page',standalone:true,imports:[FormsModule],templateUrl:'./nextcontribution-page.component.html',styleUrl:'./nextcontribution-page.component.css'})
export class NextContributionPageComponent {
 readonly auth=inject(AuthService);readonly i18n=inject(I18nService);private readonly http=inject(HttpClient);
 readonly records=signal<Contribution[]>([]);readonly selected=signal<Contribution|null>(null);readonly ledger=signal<Ledger|null>(null);readonly busy=signal(false);readonly error=signal('');readonly notice=signal('');
 query='';filter='';editor=false;eventId='';draft:Record<string,string>={};aiAssisted=false;segments:Segment[]=[];
 reviewOutcome='VERIFIED';rationale='';correctionType='CORRECTION';description='';updatedHumanAiDivision='';
 readonly statuses=['DECLARED_UNVERIFIED','INDEPENDENTLY_VERIFIED','CORRECTION_REQUESTED','CONTESTED_APPEAL_OPEN'];
 readonly types=['IDEA_WITHOUT_COMMIT','CODE_MULTI_COMMIT','REVIEW_OR_TEST','HUMAN_AI_COLLABORATION','RESEARCH_OR_DESIGN','DOCUMENTATION'];
 readonly benefitStatuses=['UNKNOWN','EXPECTED','OBSERVED','INDEPENDENTLY_VERIFIED','NOT_APPLICABLE'];
 readonly effortFields=['declaredDurationNaturalUnit','workNature','difficultyAndObstacles','expertiseApplied','responsibilityAssumed','humanAiWorkDivision'];
 readonly outputFields=['problemSolvingContext','qualityAndVerifiabilityContext','maintainabilityAndSharingContext','groupedCommitRefs','evidenceRefs'];
 readonly benefitFields=['affectedPeople','baseline','expectedTarget','observedOutcome','potentialHarmsAndUncertainty'];
 constructor(){if(!localStorage.getItem('nextlife.language'))this.i18n.setLanguage('en');for(const lang of ['en','tr','de','ar'] as const)this.i18n.register(lang,Object.fromEntries(Object.entries(NCT_TRANSLATIONS[lang]).map(([k,v])=>['nct.'+k,v])));void this.load();}
 t(key:string){return this.i18n.translate('nct.'+key);}
 can(op:string){return (this.auth.user()?.realmRoles??[]).includes('nextcontribution.'+op);}
 rows(){const q=this.query.toLocaleLowerCase();return this.records().filter(r=>(!this.filter||r.verificationStatus===this.filter)&&(!q||`${r.title} ${r.projectId}`.toLocaleLowerCase().includes(q)));}
 counts(){const segments=this.records().flatMap(r=>r.contributors);return {human:segments.filter(s=>s.actorType==='HUMAN').length,ai:segments.filter(s=>s.actorType.startsWith('AI')).length,records:this.records().length};}
 entries(value:Record<string,unknown>){return Object.entries(value??{}).filter(([,v])=>v!==null&&v!==undefined&&v!=='');}
 value(v:unknown){return Array.isArray(v)?v.join('\n'):typeof v==='boolean'?this.t(v?'yes':'no'):String(v??'');}
 private url(path=''){return '/api/nextcontribution/'+path;}
 async load(){await this.run(async()=>{this.records.set(await firstValueFrom(this.http.get<Contribution[]>(this.url('contributions'))));if(this.selected())await this.fetchDetail(this.selected()!.contributionId);});}
 async choose(r:Contribution){await this.run(()=>this.fetchDetail(r.contributionId));}
 private async fetchDetail(id:string){const [record,ledger]=await Promise.all([firstValueFrom(this.http.get<Contribution>(this.url('contributions/'+encodeURIComponent(id)))),firstValueFrom(this.http.get<Ledger>(this.url('contributions/'+encodeURIComponent(id)+'/ledger')))]);this.selected.set(record);this.ledger.set(ledger);}
 open(){if(!this.can('create'))return;this.eventId='nct-ui-'+crypto.randomUUID();this.draft={contributionType:'CODE_MULTI_COMMIT',benefitStatus:'UNKNOWN'};this.aiAssisted=false;this.segments=[];this.addSegment();this.editor=true;}
 addSegment(){this.segments.push({actorId:this.segments.length?'':this.auth.user()?.id??'',actorType:'HUMAN',role:'',workSegment:'',humanAuthorshipDeclared:false,aiProvider:'',aiModelVersion:''});}
 segmentType(s:Segment){if(s.actorType!=='HUMAN')s.humanAuthorshipDeclared=false;}
 group(fields:string[]){return Object.fromEntries(fields.map(k=>[k,this.draft[k]??'']));}
 async save(){if(!this.can('create'))return;await this.run(async()=>{
  const payload={eventId:this.eventId,projectId:this.draft['projectId'],title:this.draft['title'],taskId:this.draft['taskId']||null,artifactId:this.draft['artifactId']||null,revisionId:this.draft['revisionId']||null,uploaderActorId:this.auth.user()!.id,uploaderActorType:'HUMAN',contributors:this.segments,aiAssisted:this.aiAssisted,effort:this.group(this.effortFields),contribution:{...this.group(this.outputFields),contributionType:this.draft['contributionType'],groupedCommitRefs:(this.draft['groupedCommitRefs']??'').split('\n').map(v=>v.trim()).filter(Boolean),evidenceRefs:(this.draft['evidenceRefs']??'').split('\n').map(v=>v.trim()).filter(Boolean)},humanBenefit:{...this.group(this.benefitFields),status:this.draft['benefitStatus']}};
  const r=await firstValueFrom(this.http.post<Contribution>(this.url('contributions'),payload));this.editor=false;await this.after(r.contributionId);
 });}
 async review(){const r=this.selected();if(!r||!this.can('review'))return;await this.run(async()=>{await firstValueFrom(this.http.post(this.url('contributions/'+encodeURIComponent(r.contributionId)+'/reviews'),{reviewerActorId:this.auth.user()!.id,reviewerActorType:'HUMAN',outcome:this.reviewOutcome,rationale:this.rationale}));this.rationale='';await this.after(r.contributionId);});}
 async correct(){const r=this.selected();if(!r||!this.can('update'))return;await this.run(async()=>{await firstValueFrom(this.http.post(this.url('contributions/'+encodeURIComponent(r.contributionId)+'/corrections'),{requesterActorId:this.auth.user()!.id,correctionType:this.correctionType,description:this.description,updatedHumanAiDivision:this.updatedHumanAiDivision}));this.description='';this.updatedHumanAiDivision='';await this.after(r.contributionId);});}
 private async after(id:string){this.records.set(await firstValueFrom(this.http.get<Contribution[]>(this.url('contributions'))));await this.fetchDetail(id);this.notice.set(this.t('saved'));}
 export(){const r=this.selected();if(!r)return;const url=URL.createObjectURL(new Blob([JSON.stringify(r,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download=r.contributionId+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 private async run(fn:()=>Promise<void>){if(this.busy())return;this.busy.set(true);this.error.set('');try{await fn();}catch(e){this.error.set(this.t('error')+(e instanceof HttpErrorResponse?' ('+e.status+')':''));}finally{this.busy.set(false);}}
}
