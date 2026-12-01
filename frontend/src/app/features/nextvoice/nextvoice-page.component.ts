import { unitMatches } from './unit-search';
import { Component, computed, ElementRef, OnInit, inject, signal, viewChild } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { finalize } from 'rxjs';
import { ActivatedRoute } from '@angular/router';
import { I18nService } from '../../core/i18n/i18n.service';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { ClosureRequest, FeedbackDetail, FeedbackKind, FeedbackSummary, RoutingUnit, NextVoiceService } from './nextvoice.service';

@Component({
  selector: 'nl-nextvoice-page', standalone: true, imports: [FormsModule, TranslatePipe],
  styleUrl: './nextvoice-page.component.css',
  templateUrl: './nextvoice-page.component.html'
})
export class NextVoicePageComponent implements OnInit {
  private readonly api = inject(NextVoiceService);
  readonly i18n = inject(I18nService);
  private readonly route=inject(ActivatedRoute,{optional:true});
  readonly view = signal<'new'|'mine'>('new');
  readonly kinds: FeedbackKind[] = ['PROBLEM','SUGGESTION','REQUEST','COMPLAINT','OBJECTION','APPRECIATION','THANKS','OTHER'];
  draft: { kind: FeedbackKind|''; title: string; description: string; unitId:string } = { kind: '', title: '', description: '',unitId:'' };
  readonly units=signal<RoutingUnit[]>([]);readonly unitLoading=signal(false);readonly unitError=signal(false);unitQuery='';
  private readonly unitIndex=computed(()=>new Map(this.units().map(unit=>[unit.id,unit])));
  readonly sending = signal(false); readonly sendError = signal(false); readonly submitted = signal<FeedbackDetail|null>(null);
  readonly records = signal<FeedbackSummary[]>([]); readonly total = signal(0); readonly page = signal(0); readonly hasNext = signal(false);
  readonly loading = signal(false); readonly loadError = signal(false); readonly selected = signal<FeedbackDetail|null>(null);
  readonly detailLoading = signal(false); readonly detailError = signal(false);
  private readonly detailHeading = viewChild<ElementRef<HTMLElement>>('detailHeading');
  readonly scores=[1,2,3,4,5,6,7,8,9,10];readonly answering=signal(false);readonly answerError=signal(false);benefitKind='RESPONDED';benefitScore:number|null=null;closureComment='';private answerFingerprint='';private answerKey='';
  readonly counts=signal<{total:number;open:number;waiting:number;closed:number;legacyResolved:number}|null>(null);trackingQuery='';trackingKind='';trackingState='';
  readonly noting=signal(false);readonly noteError=signal(false);note='';readonly amending=signal(false);readonly amendmentError=signal(false);readonly closureHistory=signal<ClosureRequest[]>([]);readonly historyError=signal(false);readonly historyLoading=signal(false);readonly revisionHistory=signal<{revision:number;ratingStatus:string;score:number|null;comment:string|null;createdAt:string}[]>([]);
  editingAssessment:ClosureRequest|null=null;amendKind='RESPONDED';amendScore:number|null=null;amendComment='';readonly copied=signal(false);readonly copyError=signal(false);
  readonly busy=computed(()=>this.sending()||this.answering()||this.noting()||this.amending());
  private revisionSequence=0;private listSequence=0;private historySequence=0;private summarySequence=0;private noteFingerprint='';private noteKey='';private amendmentFingerprint='';private amendmentKey='';
  private lastPayload = ''; private lastKey = ''; private selection = 0;
  ngOnInit() {this.load();this.loadUnits();const id=this.route?.snapshot.queryParamMap.get('feedback');if(id&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)){this.view.set('mine');this.select(id);}else if(this.route?.snapshot.queryParamMap.get('view')==='mine')this.view.set('mine');}
  newFeedback() {if(this.busy())return; this.submitted.set(null); this.draft={ kind:'', title:'', description:'',unitId:'' };this.unitQuery='';this.lastPayload='';this.lastKey='';this.sendError.set(false);this.view.set('new'); }
  showMine() {if(this.busy())return;this.view.set('mine');this.load();}
  applyFilters(){if(!this.busy())this.load(0);}
  showWaiting(){if(this.busy())return;this.trackingQuery='';this.trackingKind='';this.trackingState='WAITING_CONFIRMATION';this.showMine();}
  loadUnits(){
    if(this.unitLoading())return;this.unitLoading.set(true);this.unitError.set(false);
    this.api.units().pipe(finalize(()=>this.unitLoading.set(false))).subscribe({next:directory=>this.units.set(directory.units),error:()=>this.unitError.set(true)});
  }
  hasSelectedTarget(){return this.units().some(unit=>unit.id===this.draft.unitId&&unit.active&&unit.selectable);}
  targets(){
    const query=this.unitQuery.trim();
    return this.units().filter(unit=>unit.active&&unit.selectable&&['UNIT','PROGRAM'].includes(unit.kind)&&(unit.id===this.draft.unitId||!query||unitMatches(this.unitPath(unit),query)));
  }
  matchesSearch(unit:RoutingUnit){return unitMatches(this.unitPath(unit),this.unitQuery);}
  searchMatches(){return this.targets().some(unit=>this.matchesSearch(unit));}
  unitPath(unit:RoutingUnit){
    const byId=this.unitIndex();const parts=[unit.name];const seen=new Set([unit.id]);let parent=unit.parentId;
    while(parent&&parts.length<32&&!seen.has(parent)){seen.add(parent);const row=byId.get(parent);if(!row)break;parts.unshift(row.name);parent=row.parentId;}return parts.join(' / ');
  }
  destination(record:FeedbackSummary){return record.destination?.type==='UNIT'?record.destination.unitName??this.i18n.translate('voice.unit'):this.i18n.translate('voice.centralPool');}

  submit(form: NgForm) {
    if (this.busy() || form.invalid || !this.draft.kind) return;
    const payload={ kind:this.draft.kind, title:this.draft.title.trim(), description:this.draft.description.trim(), language:this.i18n.language(),unitId:this.draft.unitId||null };
    if (!payload.title || payload.description.length < 10) return;
    const fingerprint=JSON.stringify(payload);
    if (fingerprint!==this.lastPayload) {this.lastPayload=fingerprint;this.lastKey=crypto.randomUUID();}
    this.sending.set(true);this.sendError.set(false);
    this.api.submit(payload,this.lastKey).pipe(finalize(()=>this.sending.set(false))).subscribe({
      next:record=>{this.submitted.set(record);this.lastPayload='';this.lastKey='';this.load();},error:()=>this.sendError.set(true)
    });
  }
  trackSubmitted(record: FeedbackDetail) {this.view.set('mine');this.select(record.id);this.load();}
  load(page=0) {
    const seq=++this.listSequence;const summarySeq=++this.summarySequence;this.page.set(page);this.loading.set(true);this.loadError.set(false);
    this.api.summary().subscribe({next:r=>{if(summarySeq===this.summarySequence)this.counts.set(r);},error:()=>{if(summarySeq===this.summarySequence)this.counts.set(null);}});
    this.api.list(page,{query:this.trackingQuery.trim(),kind:this.trackingKind,state:this.trackingState}).subscribe({next:data=>{if(seq!==this.listSequence)return;this.records.set(data.items);this.total.set(data.total);this.hasNext.set(data.hasNext);this.loading.set(false);},error:()=>{if(seq===this.listSequence){this.records.set([]);this.total.set(0);this.hasNext.set(false);this.loadError.set(true);this.loading.set(false);}}});
  }
  statusKey(record:FeedbackSummary){const state=(record as FeedbackDetail).closure?.state??record.closureState;return state==='REQUESTED'&&record.status==='RESOLVED'?'voice.status.WAITING_CONFIRMATION':state==='CONFIRMED'&&record.status==='RESOLVED'?'voice.status.CLOSED':'voice.status.'+record.status;}
  answerClosure(decision:'CONFIRM'|'REVIEW'){
    const record=this.selected();if(!record?.closure||record.closure.state!=='REQUESTED'||this.busy()||(this.benefitKind==='RESPONDED'&&this.benefitScore===null)||(decision==='REVIEW'&&this.closureComment.trim().length<10))return;
    const answer={version:record.caseVersion??0,decision,ratingStatus:this.benefitKind,score:this.benefitKind==='RESPONDED'?this.benefitScore:null,comment:this.closureComment.trim()};const fingerprint=JSON.stringify([record.id,record.closure.id,answer]);if(fingerprint!==this.answerFingerprint){this.answerFingerprint=fingerprint;this.answerKey=crypto.randomUUID();}this.answering.set(true);this.answerError.set(false);
    this.api.answerClosure(record,answer,this.answerKey).pipe(finalize(()=>this.answering.set(false))).subscribe({next:updated=>{this.selected.set(updated);this.load(this.page());this.loadHistory(updated.id);},error:()=>this.answerError.set(true)});
  }
  select(id: string,preserve=false) {
    if(this.busy())return;
    ++this.historySequence;++this.revisionSequence;this.closureHistory.set([]);this.revisionHistory.set([]);this.historyError.set(false);this.copied.set(false);this.copyError.set(false);
    if(!preserve){this.note='';this.editingAssessment=null;this.revisionHistory.set([]);this.closureHistory.set([]);this.noteError.set(false);this.amendmentError.set(false);}
    if(!preserve){this.benefitKind='RESPONDED';this.benefitScore=null;this.closureComment='';this.answerError.set(false);}
    const attempt=++this.selection;this.selected.set(null);this.detailLoading.set(true);this.detailError.set(false);
    this.api.detail(id).subscribe({next:record=>{if(attempt!==this.selection)return;this.selected.set(record);if(!preserve&&record.closure?.respondedAt)this.editAssessment(record.closure);this.loadHistory(record.id);this.detailLoading.set(false);setTimeout(()=>this.detailHeading()?.nativeElement.focus());},error:()=>{if(attempt!==this.selection)return;this.detailError.set(true);this.detailLoading.set(false);}});
  }
  refreshSelected(){const record=this.selected();if(record&&!this.busy())this.select(record.id,true);}
  loadHistory(id:string){const seq=++this.historySequence;this.historyLoading.set(true);this.historyError.set(false);this.api.closures(id).subscribe({next:r=>{if(seq===this.historySequence){this.closureHistory.set(r);this.historyLoading.set(false);if(this.editingAssessment)this.editingAssessment=r.find(c=>c.id===this.editingAssessment?.id)??null;else {const latest=r.find(c=>!!c.respondedAt);if(latest)this.editAssessment(latest);}}},error:()=>{if(seq===this.historySequence){this.closureHistory.set([]);this.historyLoading.set(false);this.historyError.set(true);}}});}
  sendNote(reopen=false){const record=this.selected();if(!record||this.busy()||this.note.trim().length<10)return;const text=this.note.trim();const fingerprint=JSON.stringify([record.id,record.caseVersion,reopen,text]);if(fingerprint!==this.noteFingerprint){this.noteFingerprint=fingerprint;this.noteKey=crypto.randomUUID();}this.noting.set(true);this.noteError.set(false);this.api.ownerNote(record,text,reopen,this.noteKey).pipe(finalize(()=>this.noting.set(false))).subscribe({next:r=>{this.selected.set(r);this.note='';this.load(this.page());this.loadHistory(r.id);},error:()=>this.noteError.set(true)});}
  editAssessment(request:ClosureRequest){if(this.busy())return;this.editingAssessment=request;this.amendKind=request.ratingStatus==='WITHDRAWN'?'RESPONDED':request.ratingStatus??'DECLINED';this.amendScore=request.score;this.amendComment=request.comment??'';this.amendmentError.set(false);this.revisionHistory.set([]);}
  saveAssessment(withdraw:ClosureRequest|null=null){const record=this.selected();const request=withdraw??this.editingAssessment;if(!record||!request||!request.respondedAt||this.busy()||(!withdraw&&this.amendKind==='RESPONDED'&&this.amendScore===null))return;
    const body={revision:request.assessmentRevision??1,ratingStatus:withdraw?'WITHDRAWN':this.amendKind,score:withdraw||this.amendKind!=='RESPONDED'?null:this.amendScore,comment:withdraw?'':this.amendComment.trim()};const fingerprint=JSON.stringify([record.id,request.id,body]);if(fingerprint!==this.amendmentFingerprint){this.amendmentFingerprint=fingerprint;this.amendmentKey=crypto.randomUUID();}
    this.amending.set(true);this.amendmentError.set(false);this.api.amendAssessment(record.id,request,body,this.amendmentKey).pipe(finalize(()=>this.amending.set(false))).subscribe({next:r=>{this.selected.set(r);this.editingAssessment=null;this.loadHistory(r.id);this.load(this.page());},error:()=>this.amendmentError.set(true)});
  }
  viewRevisions(request:ClosureRequest){const record=this.selected();if(!record||this.busy())return;const seq=++this.revisionSequence;this.revisionHistory.set([]);this.api.assessmentHistory(record.id,request.id).subscribe({next:r=>{if(seq===this.revisionSequence&&this.selected()?.id===record.id)this.revisionHistory.set(r);},error:()=>{if(seq===this.revisionSequence)this.historyError.set(true);}});}
  async copyLink(){const record=this.selected();if(!record)return;this.copied.set(false);this.copyError.set(false);try{const url=new URL('/nextvoice',window.location.origin);url.searchParams.set('view','mine');url.searchParams.set('feedback',record.id);await navigator.clipboard.writeText(url.href);this.copied.set(true);}catch{this.copyError.set(true);}}
  date(value: string) {return new Intl.DateTimeFormat(this.i18n.locale(),{dateStyle:'medium',timeStyle:'short'}).format(new Date(value));}
}
