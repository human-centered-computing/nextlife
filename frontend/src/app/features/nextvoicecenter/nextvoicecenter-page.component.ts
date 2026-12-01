import { VoiceAIComponent } from '../nextai/voice-ai.component';
import { VoiceProjectsComponent } from '../nextproject/voice-projects.component';
import { RepresentativeManagerComponent } from '../nextvoiceresponse/representative-manager.component';
import { unitMatches,routingPath } from '../nextvoice/unit-search';
import { Component,inject,signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../core/auth/auth.service';
import { I18nService } from '../../core/i18n/i18n.service';
import { FeedbackDetail,FeedbackKind,FeedbackSummary,NextVoiceService,RoutingUnit } from '../nextvoice/nextvoice.service';
import { Beneficiary,NextVoiceCenterService } from './nextvoicecenter.service';
@Component({selector:'app-nextvoicecenter',standalone:true,imports:[FormsModule,RepresentativeManagerComponent,VoiceProjectsComponent,VoiceAIComponent],templateUrl:'./nextvoicecenter-page.component.html',styleUrl:'./nextvoicecenter-page.component.css'})
export class NextVoiceCenterPageComponent {
 readonly auth=inject(AuthService);readonly i18n=inject(I18nService);private readonly api=inject(NextVoiceCenterService);private readonly voice=inject(NextVoiceService);
 readonly records=signal<FeedbackSummary[]>([]);readonly selected=signal<FeedbackDetail|null>(null);readonly units=signal<RoutingUnit[]>([]);readonly people=signal<Beneficiary[]>([]);
 readonly loading=signal(false);readonly pending=signal(false);readonly searching=signal(false);readonly error=signal('');readonly unitError=signal(false);readonly notice=signal('');readonly hasNext=signal(false);readonly page=signal(0);
 status='RECEIVED';message='';unitMessage='';unitId='';unitQuery='';createMode=false;personQuery='';beneficiaryId='';draft={kind:'PROBLEM' as FeedbackKind,title:'',description:'',unitId:''};
 readonly kinds:FeedbackKind[]=['PROBLEM','SUGGESTION','REQUEST','COMPLAINT','OBJECTION','APPRECIATION','THANKS','OTHER'];
 private selection=0;private actionFingerprint='';private actionKey='';private createFingerprint='';private createKey='';
 constructor(){this.load();this.loadUnits();}
 t(key:string){return this.i18n.translate('center.'+key);}v(key:string){return this.i18n.translate('voice.'+key);}can(action:string){return this.auth.hasPermission('nextvoice.center.'+action);}
 caseStatus(record:FeedbackSummary){const state=(record as FeedbackDetail).closure?.state??record.closureState;return this.v(state==='REQUESTED'?'status.WAITING_CONFIRMATION':state==='CONFIRMED'?'status.CLOSED':'status.'+record.status);}
 load(page=0){if(this.loading())return;this.loading.set(true);this.error.set('');this.api.list(this.status,page).pipe(finalize(()=>this.loading.set(false))).subscribe({next:result=>{this.records.set(result.items);this.page.set(result.page);this.hasNext.set(result.hasNext);},error:error=>this.fail(error)});}
 loadUnits(){this.unitError.set(false);this.voice.units().subscribe({next:result=>this.units.set(result.units),error:()=>this.unitError.set(true)});}
 path(unit:RoutingUnit){return routingPath(unit,this.units());}
 matches(){return this.targets().filter(unit=>unitMatches(this.path(unit),this.unitQuery));}
 pickUnit(id:string,create=false){if(create)this.draft.unitId=id;else this.unitId=id;this.unitQuery='';}
 missingTarget(){return !!this.unitId&&!this.units().some(unit=>unit.id===this.unitId&&unit.active&&unit.selectable);}
 targetLabel(){return this.selected()?.assignment?.unitName??this.selected()?.destination?.unitName??this.v('unitUnavailable');}
 targets(){const query=this.unitQuery.trim();return this.units().filter(unit=>unit.active&&unit.selectable&&['UNIT','PROGRAM'].includes(unit.kind)&&(unit.id===this.unitId||!query||unitMatches(routingPath(unit,this.units()),query)));}
 select(id:string,preserve=false){if(this.pending())return;const sequence=++this.selection;this.error.set('');if(!preserve){this.selected.set(null);this.message='';this.unitMessage='';this.unitQuery='';this.unitId='';}this.api.detail(id).subscribe({next:record=>{if(sequence!==this.selection)return;this.selected.set(record);if(!preserve)this.unitId=record.assignment?.unitId??record.destination?.unitId??'';},error:error=>{if(sequence===this.selection){this.selected.set(null);this.fail(error);}}});}
 act(operation:'assign'|'respond'|'resolve'){
  const text=(operation==='assign'?this.unitMessage:this.message).trim();
  const record=this.selected();if(!record||this.pending()||record.status==='RESOLVED'||!this.can(operation)||text.length<10||(operation==='assign'&&!this.unitId))return;
  const data={version:record.caseVersion??0,message:text,...(operation==='assign'?{unitId:this.unitId}:{})};const fingerprint=JSON.stringify([record.id,operation,data]);if(fingerprint!==this.actionFingerprint){this.actionFingerprint=fingerprint;this.actionKey=crypto.randomUUID();}
  this.pending.set(true);this.error.set('');this.api.act(record.id,operation,data,this.actionKey).pipe(finalize(()=>this.pending.set(false))).subscribe({next:updated=>{this.selected.set(updated);if(operation==='assign')this.unitMessage='';else this.message='';this.notice.set(this.t('saved'));this.load(this.page());},error:error=>this.fail(error)});
 }
 openCreate(){if(!this.can('create'))return;this.createMode=true;this.unitQuery='';this.beneficiaryId='';this.people.set([]);this.personQuery='';this.draft={kind:'PROBLEM',title:'',description:'',unitId:''};this.createFingerprint='';this.createKey='';this.error.set('');}
 searchPeople(){if(!this.can('create')||this.searching()||this.personQuery.trim().length<2)return;this.searching.set(true);this.error.set('');const query=this.personQuery.trim();this.api.people(query).pipe(finalize(()=>this.searching.set(false))).subscribe({next:people=>{if(this.personQuery.trim()===query)this.people.set(people);},error:error=>this.fail(error)});}
 create(){if(!this.can('create')||this.pending()||!this.beneficiaryId||!this.draft.title.trim()||this.draft.description.trim().length<10)return;
  const data={kind:this.draft.kind,title:this.draft.title.trim(),description:this.draft.description.trim(),language:this.i18n.language(),unitId:this.draft.unitId||null};const fingerprint=JSON.stringify([this.beneficiaryId,data]);if(fingerprint!==this.createFingerprint){this.createFingerprint=fingerprint;this.createKey=crypto.randomUUID();}
  this.pending.set(true);this.error.set('');this.api.create(this.beneficiaryId,data,this.createKey).pipe(finalize(()=>this.pending.set(false))).subscribe({next:record=>{this.selected.set(record);this.message='';this.unitMessage='';this.unitId=record.destination?.unitId??'';this.createMode=false;this.notice.set(this.t('created')+' '+record.trackingNumber);this.load();},error:error=>this.fail(error)});
 }
 private fail(error:unknown){this.error.set(this.t(error instanceof HttpErrorResponse?(error.status===403?'forbidden':error.status===409?'conflict':'error'):'error'));}
}
