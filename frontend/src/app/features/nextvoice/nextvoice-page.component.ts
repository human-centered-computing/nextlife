import { Component, ElementRef, OnInit, inject, signal, viewChild } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { finalize } from 'rxjs';
import { I18nService } from '../../core/i18n/i18n.service';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { FeedbackDetail, FeedbackKind, FeedbackSummary, NextVoiceService } from './nextvoice.service';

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
          <article class="voice-confirmation" role="status"><span class="received-mark" aria-hidden="true">✓</span><h2>{{ 'voice.sent' | translate }}</h2><p>{{ 'voice.sentHelp' | translate }}</p><strong class="tracking">{{ record.trackingNumber }}</strong><div class="voice-actions"><button type="button" class="primary" (click)="trackSubmitted(record)">{{ 'voice.track' | translate }}</button><button type="button" class="secondary" (click)="newFeedback()">{{ 'voice.another' | translate }}</button></div></article>
        } @else {
          <div class="voice-compose">
            <article class="voice-card"><h2>{{ 'voice.formHeading' | translate }}</h2><form #form="ngForm" (ngSubmit)="submit(form)" [attr.aria-busy]="sending()">
              <label for="voice-kind">{{ 'voice.kind' | translate }} <span aria-hidden="true">*</span></label><select id="voice-kind" name="kind" [(ngModel)]="draft.kind" required [disabled]="sending()"><option value="" disabled>{{ 'voice.chooseKind' | translate }}</option>@for (kind of kinds; track kind) { <option [value]="kind">{{ 'voice.kind.' + kind | translate }}</option> }</select>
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
              <button type="button" class="feedback-row" [class.active]="selected()?.id === record.id" (click)="select(record.id)"><div class="record-meta"><span>{{ record.trackingNumber }}</span><span class="status-chip">{{ 'voice.received' | translate }}</span></div><strong>{{ record.title }}</strong><div class="record-meta"><span>{{ 'voice.kind.' + record.kind | translate }}</span><time [attr.datetime]="record.createdAt">{{ date(record.createdAt) }}</time></div></button>
            } @empty { @if (!loadError()) { <div class="empty-message"><h3>{{ 'voice.emptyTitle' | translate }}</h3><p>{{ 'voice.emptyText' | translate }}</p><button type="button" class="primary" (click)="newFeedback()">{{ 'voice.new' | translate }}</button></div> } } }
            @if (total() > 20) { <footer class="pagination"><button type="button" class="secondary" (click)="load(page() - 1)" [disabled]="page() === 0 || loading()">{{ 'voice.previous' | translate }}</button><span>{{ page() + 1 }}</span><button type="button" class="secondary" (click)="load(page() + 1)" [disabled]="!hasNext() || loading()">{{ 'voice.next' | translate }}</button></footer> }
          </section>
          <aside class="voice-card voice-detail" [attr.aria-busy]="detailLoading()">
            @if (detailLoading()) { <p role="status">{{ 'voice.loading' | translate }}</p> }
            @if (detailError()) { <p class="voice-error" role="alert">{{ 'voice.detailError' | translate }}</p> }
            @if (selected(); as record) { <span class="eyebrow">{{ record.trackingNumber }}</span><h2 #detailHeading tabindex="-1">{{ record.title }}</h2><span class="status-chip">{{ 'voice.received' | translate }}</span><dl><div><dt>{{ 'voice.kind' | translate }}</dt><dd>{{ 'voice.kind.' + record.kind | translate }}</dd></div><div><dt>{{ 'voice.created' | translate }}</dt><dd>{{ date(record.createdAt) }}</dd></div></dl><h3>{{ 'voice.description' | translate }}</h3><p class="description">{{ record.description }}</p><div class="timeline"><span aria-hidden="true">●</span><div><strong>{{ 'voice.received' | translate }}</strong><p>{{ 'voice.receivedHelp' | translate }}</p><time [attr.datetime]="record.createdAt">{{ date(record.createdAt) }}</time></div></div> }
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
  readonly kinds: FeedbackKind[] = ['PROBLEM','SUGGESTION','REQUEST','COMPLAINT','OBJECTION','OTHER'];
  draft: { kind: FeedbackKind|''; title: string; description: string } = { kind: '', title: '', description: '' };
  readonly sending = signal(false); readonly sendError = signal(false); readonly submitted = signal<FeedbackDetail|null>(null);
  readonly records = signal<FeedbackSummary[]>([]); readonly total = signal(0); readonly page = signal(0); readonly hasNext = signal(false);
  readonly loading = signal(false); readonly loadError = signal(false); readonly selected = signal<FeedbackDetail|null>(null);
  readonly detailLoading = signal(false); readonly detailError = signal(false);
  private readonly detailHeading = viewChild<ElementRef<HTMLElement>>('detailHeading');
  private lastPayload = ''; private lastKey = ''; private selection = 0;
  ngOnInit() { this.load(); }
  newFeedback() { this.submitted.set(null); this.draft={ kind:'', title:'', description:'' };this.sendError.set(false);this.view.set('new'); }
  showMine() {this.view.set('mine');this.load();}
  submit(form: NgForm) {
    if (this.sending() || form.invalid || !this.draft.kind) return;
    const payload={ kind:this.draft.kind, title:this.draft.title.trim(), description:this.draft.description.trim(), language:this.i18n.language() };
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
  select(id: string) {
    const attempt=++this.selection;this.selected.set(null);this.detailLoading.set(true);this.detailError.set(false);
    this.api.detail(id).subscribe({next:record=>{if(attempt!==this.selection)return;this.selected.set(record);this.detailLoading.set(false);setTimeout(()=>this.detailHeading()?.nativeElement.focus());},error:()=>{if(attempt!==this.selection)return;this.detailError.set(true);this.detailLoading.set(false);}});
  }
  date(value: string) {return new Intl.DateTimeFormat(this.i18n.locale(),{dateStyle:'medium',timeStyle:'short'}).format(new Date(value));}
}
