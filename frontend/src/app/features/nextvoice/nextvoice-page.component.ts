import { unitMatches } from './unit-search';
import { Component, computed, ElementRef, OnInit, inject, signal, viewChild } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { finalize } from 'rxjs';
import { I18nService } from '../../core/i18n/i18n.service';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { FeedbackDetail, FeedbackKind, FeedbackSummary, RoutingUnit, NextVoiceService } from './nextvoice.service';

@Component({
  selector: 'nl-nextvoice-page', standalone: true, imports: [FormsModule, TranslatePipe],
  styleUrl: './nextvoice-page.component.css',
  template: `
    <section class="voice-page">
      <header class="voice-header"><div><span class="eyebrow">NextVoice</span><h1>{{ 'voice.heading' | translate }}</h1><p>{{ 'voice.intro' | translate }}</p></div><span class="privacy-tag">{{ 'voice.private' | translate }}</span></header>
      <nav class="voice-tabs" [attr.aria-label]="'voice.navigation' | translate">
        <button type="button" [class.selected]="view() === 'new'" [attr.aria-pressed]="view() === 'new'" (click)="view.set('new')">{{ 'voice.new' | translate }}</button>
        <button type="button" [class.selected]="view() === 'mine'" [attr.aria-pressed]="view() === 'mine'" (click)="showMine()">{{ 'voice.mine' | translate }} @if (total() > 0) { <span class="count">{{ total() }}</span> }</button>
      </nav>
      @if (view() === 'new') {
        @if (submitted(); as record) {
          <article class="voice-confirmation" role="status"><span class="received-mark" aria-hidden="true">✓</span><h2>{{ 'voice.sent' | translate }}</h2><p>{{ 'voice.sentHelp' | translate }}</p><strong class="tracking">{{ record.trackingNumber }}</strong><p>{{ 'voice.destination' | translate }}: <strong>{{ destination(record) }}</strong></p><div class="voice-actions"><button type="button" class="primary" (click)="trackSubmitted(record)">{{ 'voice.track' | translate }}</button><button type="button" class="secondary" (click)="newFeedback()">{{ 'voice.another' | translate }}</button></div></article>
        } @else {
          <div class="voice-compose">
            <article class="voice-card"><h2>{{ 'voice.formHeading' | translate }}</h2><form #form="ngForm" (ngSubmit)="submit(form)" [attr.aria-busy]="sending()">
              <label for="voice-kind">{{ 'voice.kind' | translate }} <span aria-hidden="true">*</span></label><select id="voice-kind" name="kind" [(ngModel)]="draft.kind" required [disabled]="sending()"><option value="" disabled>{{ 'voice.chooseKind' | translate }}</option>@for (kind of kinds; track kind) { <option [value]="kind">{{ 'voice.kind.' + kind | translate }}</option> }</select>
              <label for="voice-unit-search">{{ 'voice.unitSearch' | translate }}</label><input id="voice-unit-search" type="search" name="unitSearch" [(ngModel)]="unitQuery" [disabled]="sending()" [placeholder]="'voice.unitSearchHint' | translate" />
              @if(unitQuery.trim()&&!unitLoading()&&!unitError()){<div class="unit-results" aria-live="polite">@for(unit of targets();track unit.id){@if(matchesSearch(unit)){<button type="button" class="secondary" [disabled]="sending()" (click)="draft.unitId=unit.id;unitQuery=''">{{unitPath(unit)}}</button>}}@if(!searchMatches()){<p>{{ 'voice.unitsEmpty' | translate }}</p>}</div>}
              <label for="voice-unit">{{ 'voice.unit' | translate }}</label><select id="voice-unit" name="unitId" [(ngModel)]="draft.unitId" [disabled]="sending()" aria-describedby="voice-unit-help"><option value="">{{ 'voice.centralPool' | translate }}</option>@if(draft.unitId&&!hasSelectedTarget()){<option [value]="draft.unitId">{{ 'voice.unitUnavailable' | translate }}</option>}@for(unit of targets();track unit.id){<option [value]="unit.id">{{ unitPath(unit) }} · {{ 'voice.targetKind.'+unit.kind | translate }}</option>}</select>
              <p class="field-help" id="voice-unit-help">{{ 'voice.unitHelp' | translate }}</p>
              @if(unitLoading()){<p role="status">{{ 'voice.unitsLoading' | translate }}</p>}
              @if(unitError()){<div class="voice-error" role="status"><p>{{ 'voice.unitsError' | translate }}</p><button type="button" class="secondary" (click)="loadUnits()" [disabled]="unitLoading()||sending()">{{ 'voice.refresh' | translate }}</button></div>}
              <label for="voice-title">{{ 'voice.title' | translate }} <span aria-hidden="true">*</span></label><input id="voice-title" name="title" [(ngModel)]="draft.title" required maxlength="160" [disabled]="sending()" [placeholder]="'voice.titleHint' | translate" />
              <label for="voice-description">{{ 'voice.description' | translate }} <span aria-hidden="true">*</span></label><textarea id="voice-description" name="description" [(ngModel)]="draft.description" required minlength="10" maxlength="10000" rows="8" [disabled]="sending()" aria-describedby="voice-description-help" [placeholder]="'voice.descriptionHint' | translate"></textarea>
              <div class="field-help" id="voice-description-help"><span>{{ 'voice.minimum' | translate }}</span><span>{{ draft.description.length }} / 10000</span></div>
              @if (sendError()) { <p class="voice-error" role="alert">{{ 'voice.sendError' | translate }}</p> }
              <footer class="form-footer"><p>{{ 'voice.accountNote' | translate }}</p><button type="submit" class="primary" [disabled]="form.invalid || sending() || !draft.title.trim() || draft.description.trim().length < 10">{{ (sending() ? 'voice.sending' : 'voice.send') | translate }} <span aria-hidden="true">→</span></button></footer>
            </form></article>
            <aside class="voice-guide"><span class="guide-icon" aria-hidden="true">↗</span><h2>{{ 'voice.guideTitle' | translate }}</h2><p>{{ 'voice.guideText' | translate }}</p><ol><li>{{ 'voice.guideOne' | translate }}</li><li>{{ 'voice.guideTwo' | translate }}</li><li>{{ 'voice.guideThree' | translate }}</li></ol><div class="guide-note">{{ 'voice.sensitiveNote' | translate }}</div></aside>
          </div>
        }
      } @else {
        <div class="voice-tracking">
          <section class="voice-card voice-list" [attr.aria-busy]="loading()"><header class="list-header"><div><h2>{{ 'voice.mine' | translate }}</h2><p>{{ 'voice.listHelp' | translate }}</p></div><button type="button" class="secondary" (click)="load(page())" [disabled]="loading()">{{ 'voice.refresh' | translate }}</button></header>
            @if (loadError()) { <p class="voice-error" role="alert">{{ 'voice.loadError' | translate }}</p> }
            @if (loading()) { <p role="status" class="empty-message">{{ 'voice.loading' | translate }}</p> }
            @else { @for (record of records(); track record.id) {
              <button type="button" class="feedback-row" [class.active]="selected()?.id === record.id" (click)="select(record.id)"><div class="record-meta"><span>{{ record.trackingNumber }}</span><span class="status-chip">{{ statusKey(record) | translate }}</span></div><strong>{{ record.title }}</strong>@if(record.createdVia==='NEXTVOICE_CENTER'){<small>{{ 'voice.createdViaCenter' | translate }}</small>}<div class="record-meta"><span>{{ 'voice.kind.' + record.kind | translate }}</span><time [attr.datetime]="record.createdAt">{{ date(record.createdAt) }}</time></div></button>
            } @empty { @if (!loadError()) { <div class="empty-message"><h3>{{ 'voice.emptyTitle' | translate }}</h3><p>{{ 'voice.emptyText' | translate }}</p><button type="button" class="primary" (click)="newFeedback()">{{ 'voice.new' | translate }}</button></div> } } }
            @if (total() > 20) { <footer class="pagination"><button type="button" class="secondary" (click)="load(page() - 1)" [disabled]="page() === 0 || loading()">{{ 'voice.previous' | translate }}</button><span>{{ page() + 1 }}</span><button type="button" class="secondary" (click)="load(page() + 1)" [disabled]="!hasNext() || loading()">{{ 'voice.next' | translate }}</button></footer> }
          </section>
          <aside class="voice-card voice-detail" [attr.aria-busy]="detailLoading()">
            @if (detailLoading()) { <p role="status">{{ 'voice.loading' | translate }}</p> }
            @if (detailError()) { <p class="voice-error" role="alert">{{ 'voice.detailError' | translate }}</p> }
            @if (selected(); as record) { <span class="eyebrow">{{ record.trackingNumber }}</span><h2 #detailHeading tabindex="-1">{{ record.title }}</h2><span class="status-chip">{{ statusKey(record) | translate }}</span><dl><div><dt>{{ 'voice.kind' | translate }}</dt><dd>{{ 'voice.kind.' + record.kind | translate }}</dd></div><div><dt>{{ 'voice.created' | translate }}</dt><dd>{{ date(record.createdAt) }}</dd></div><div><dt>{{ 'voice.destination' | translate }}</dt><dd>{{ destination(record) }}</dd></div>@if(record.assignment){<div><dt>{{ 'voice.assignment' | translate }}</dt><dd>{{record.assignment.unitName}}</dd></div>}</dl>@if(record.createdVia==='NEXTVOICE_CENTER'){<p class="status-chip">{{ 'voice.createdViaCenter' | translate }}</p>}<h3>{{ 'voice.description' | translate }}</h3><p class="description">{{ record.description }}</p><div class="timeline"><span aria-hidden="true">●</span><div><strong>{{ 'voice.received' | translate }}</strong><p>{{ 'voice.receivedHelp' | translate }}</p><time [attr.datetime]="record.createdAt">{{ date(record.createdAt) }}</time></div></div>@if(record.closure;as closure){<section class="closure-panel"><h3>{{ 'voice.closureTitle' | translate }}</h3>@if(closure.state==='REQUESTED'){<p>{{ 'voice.closureQuestion' | translate }}</p><label for="voice-benefit-kind">{{ 'voice.benefitQuestion' | translate }}</label><select id="voice-benefit-kind" [(ngModel)]="benefitKind" (ngModelChange)="benefitScore=null" [disabled]="answering()"><option value="RESPONDED">{{ 'voice.rateBenefit' | translate }}</option><option value="DECLINED">{{ 'voice.declineRating' | translate }}</option><option value="NOT_APPLICABLE">{{ 'voice.cannotRate' | translate }}</option></select>@if(benefitKind==='RESPONDED'){<label for="voice-benefit-score">{{ 'voice.scoreLabel' | translate }}</label><select id="voice-benefit-score" [(ngModel)]="benefitScore" [disabled]="answering()"><option [ngValue]="null">{{ 'voice.chooseScore' | translate }}</option>@for(score of scores;track score){<option [ngValue]="score">{{score}} / 10</option>}</select>}<p>{{ 'voice.benefitHelp' | translate }}</p><label for="voice-closure-comment">{{ 'voice.closureComment' | translate }}</label><textarea id="voice-closure-comment" [(ngModel)]="closureComment" maxlength="5000" rows="3" [disabled]="answering()"></textarea><div class="actions"><button type="button" class="primary" (click)="answerClosure('CONFIRM')" [disabled]="answering()||(benefitKind==='RESPONDED'&&benefitScore===null)">{{ 'voice.confirmClosure' | translate }}</button><button type="button" class="secondary" (click)="answerClosure('REVIEW')" [disabled]="answering()||closureComment.trim().length<10||(benefitKind==='RESPONDED'&&benefitScore===null)">{{ 'voice.requestReview' | translate }}</button></div>}@else{<p>{{ (closure.state==='CONFIRMED'?'voice.closureConfirmed':'voice.closureRejected') | translate }}</p>@if(closure.score!==null){<p>{{ 'voice.scoreLabel' | translate }}: {{closure.score}} / 10</p>}}@if(answerError()){<p role="alert">{{ 'voice.closureError' | translate }}</p>}</section>}@for(event of record.events??[];track event.caseVersion){<div class="timeline"><span aria-hidden="true">●</span><div><strong>{{ (event.operation==='RESOLVED'&&record.closure?'voice.event.CLOSURE_REQUESTED':'voice.event.'+event.operation) | translate }}@if(event.unitName){ · {{event.unitName}}}</strong><p class="description">{{event.message}}</p><time [attr.datetime]="event.createdAt">{{date(event.createdAt)}}</time></div></div>} }
            @else if (!detailLoading() && !detailError()) { <div class="detail-placeholder"><span aria-hidden="true">↖</span><h2>{{ 'voice.select' | translate }}</h2><p>{{ 'voice.selectHelp' | translate }}</p></div> }
          </aside>
        </div>
      }
    </section>
  `
})
export class NextVoicePageComponent implements OnInit {
  private readonly api = inject(NextVoiceService);
  readonly i18n = inject(I18nService);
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
  private lastPayload = ''; private lastKey = ''; private selection = 0;
  ngOnInit() { this.load();this.loadUnits(); }
  newFeedback() { this.submitted.set(null); this.draft={ kind:'', title:'', description:'',unitId:'' };this.unitQuery='';this.lastPayload='';this.lastKey='';this.sendError.set(false);this.view.set('new'); }
  showMine() {this.view.set('mine');this.load();}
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
    if (this.sending() || form.invalid || !this.draft.kind) return;
    const payload={ kind:this.draft.kind, title:this.draft.title.trim(), description:this.draft.description.trim(), language:this.i18n.language(),unitId:this.draft.unitId||null };
    if (!payload.title || payload.description.length < 10) return;
    const fingerprint=JSON.stringify(payload);
    if (fingerprint!==this.lastPayload) {this.lastPayload=fingerprint;this.lastKey=crypto.randomUUID();}
    this.sending.set(true);this.sendError.set(false);
    this.api.submit(payload,this.lastKey).pipe(finalize(()=>this.sending.set(false))).subscribe({
      next:record=>{this.submitted.set(record);this.lastPayload='';this.lastKey='';this.load();},error:()=>this.sendError.set(true)
    });
  }
  trackSubmitted(record: FeedbackDetail) {this.view.set('mine');this.selected.set(record);this.load();}
  load(page=0) {
    this.page.set(page);this.loading.set(true);this.loadError.set(false);
    this.api.list(page).pipe(finalize(()=>this.loading.set(false))).subscribe({next:data=>{this.records.set(data.items);this.total.set(data.total);this.hasNext.set(data.hasNext);},error:()=>this.loadError.set(true)});
  }
  statusKey(record:FeedbackSummary){const state=(record as FeedbackDetail).closure?.state??record.closureState;return state==='REQUESTED'?'voice.status.WAITING_CONFIRMATION':state==='CONFIRMED'?'voice.status.CLOSED':'voice.status.'+record.status;}
  answerClosure(decision:'CONFIRM'|'REVIEW'){
    const record=this.selected();if(!record?.closure||record.closure.state!=='REQUESTED'||this.answering()||(this.benefitKind==='RESPONDED'&&this.benefitScore===null)||(decision==='REVIEW'&&this.closureComment.trim().length<10))return;
    const answer={version:record.caseVersion??0,decision,ratingStatus:this.benefitKind,score:this.benefitKind==='RESPONDED'?this.benefitScore:null,comment:this.closureComment.trim()};const fingerprint=JSON.stringify([record.id,record.closure.id,answer]);if(fingerprint!==this.answerFingerprint){this.answerFingerprint=fingerprint;this.answerKey=crypto.randomUUID();}this.answering.set(true);this.answerError.set(false);
    this.api.answerClosure(record,answer,this.answerKey).pipe(finalize(()=>this.answering.set(false))).subscribe({next:updated=>{this.selected.set(updated);this.load(this.page());},error:()=>this.answerError.set(true)});
  }
  select(id: string) {
    if(this.answering())return;this.benefitKind='RESPONDED';this.benefitScore=null;this.closureComment='';this.answerError.set(false);
    const attempt=++this.selection;this.selected.set(null);this.detailLoading.set(true);this.detailError.set(false);
    this.api.detail(id).subscribe({next:record=>{if(attempt!==this.selection)return;this.selected.set(record);this.detailLoading.set(false);setTimeout(()=>this.detailHeading()?.nativeElement.focus());},error:()=>{if(attempt!==this.selection)return;this.detailError.set(true);this.detailLoading.set(false);}});
  }
  date(value: string) {return new Intl.DateTimeFormat(this.i18n.locale(),{dateStyle:'medium',timeStyle:'short'}).format(new Date(value));}
}
