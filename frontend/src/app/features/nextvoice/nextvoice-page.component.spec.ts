import { TestBed, ComponentFixture } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { of, Subject, throwError } from 'rxjs';
import { NextVoicePageComponent } from './nextvoice-page.component';
import { FeedbackDetail, NextVoiceService } from './nextvoice.service';
import { I18nService } from '../../core/i18n/i18n.service';

const record: FeedbackDetail={id:'entry-a',trackingNumber:'NV-00000001',kind:'SUGGESTION',title:'A useful suggestion',description:'A synthetic individual feedback description.',status:'RECEIVED',language:'en',createdAt:'2026-11-30T12:00:00Z'};
describe('NextVoice feedback workflow',()=>{
 let fixture:ComponentFixture<NextVoicePageComponent>;
 let api:any;
 beforeEach(async()=>{
  localStorage.clear();
  api={summary:vi.fn(()=>of({total:0,open:0,waiting:0,closed:0,legacyResolved:0})),closures:vi.fn(()=>of([])),assessmentHistory:vi.fn(()=>of([])),amendAssessment:vi.fn(()=>of(record)),ownerNote:vi.fn(()=>of(record)),answerClosure:vi.fn(()=>of(record)),units:vi.fn(()=>of({institutionId:'synthetic',units:[]})),list:vi.fn(()=>of({items:[],page:0,pageSize:20,total:0,hasNext:false})),submit:vi.fn(()=>of(record)),detail:vi.fn(()=>of(record))};
  TestBed.configureTestingModule({imports:[NextVoicePageComponent],providers:[{provide:NextVoiceService,useValue:api}]});
  fixture=TestBed.createComponent(NextVoicePageComponent);fixture.detectChanges();await fixture.whenStable();
 });
 afterEach(()=>{TestBed.resetTestingModule();localStorage.clear();document.documentElement.dir='ltr';});
 async function fill(){
  const root=fixture.nativeElement as HTMLElement;
  for(const [selector,value,event] of [['#voice-kind','SUGGESTION','change'],['#voice-title','A useful suggestion','input'],['#voice-description','A synthetic individual feedback description.','input']]){
   const input=root.querySelector(selector) as HTMLInputElement;input.value=value;input.dispatchEvent(new Event(event,{bubbles:true}));
  }
  fixture.detectChanges();await fixture.whenStable();
 }
 async function send(){fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));fixture.detectChanges();await fixture.whenStable();}
 it('keeps submission disabled until required feedback fields are valid',async()=>{
  expect(fixture.nativeElement.querySelector('button[type=submit]').disabled).toBe(true);
  await fill();expect(fixture.nativeElement.querySelector('button[type=submit]').disabled).toBe(false);
 });
 it('shows the server tracking number and opens the submitted record',async()=>{
  await fill();await send();
  expect(api.submit).toHaveBeenCalledTimes(1);expect(api.submit.mock.calls[0][0].title).toBe(record.title);
  expect(fixture.nativeElement.textContent).toContain(record.trackingNumber);
  expect(fixture.nativeElement.querySelector('[role=status]')).not.toBeNull();
  fixture.nativeElement.querySelector('.voice-confirmation .primary').click();fixture.detectChanges();
  expect(fixture.nativeElement.querySelector('.voice-detail').textContent).toContain(record.description);
 });
 it('preserves text after a failed request and reuses its idempotency key',async()=>{
  api.submit.mockReturnValueOnce(throwError(()=>new Error('network unavailable')));
  await fill();await send();
  expect(fixture.nativeElement.querySelector('[role=alert]')).not.toBeNull();
  expect(fixture.nativeElement.querySelector('#voice-description').value).toBe(record.description);
  expect(fixture.nativeElement.querySelector('.voice-confirmation')).toBeNull();
  await send();expect(api.submit.mock.calls[0][1]).toBe(api.submit.mock.calls[1][1]);
  expect(fixture.nativeElement.textContent).toContain(record.trackingNumber);
 });
 it('does not submit twice while the first request is pending',async()=>{
  const pending=new Subject<FeedbackDetail>();api.submit.mockReturnValue(pending);
  await fill();await send();await send();expect(api.submit).toHaveBeenCalledTimes(1);
  expect(fixture.nativeElement.querySelector('button[type=submit]').disabled).toBe(true);
  pending.next(record);pending.complete();fixture.detectChanges();
 });
 it('shows a distinct error rather than an empty list when tracking fails',()=>{
  api.list.mockReturnValue(throwError(()=>new Error('unavailable')));fixture.componentInstance.showMine();fixture.detectChanges();
  expect(fixture.nativeElement.querySelector('[role=alert]')).not.toBeNull();
  expect(fixture.nativeElement.textContent).not.toContain('Henüz geri bildiriminiz yok');
 });
 it('does not reveal a previous detail when a new record is unavailable',()=>{
  fixture.componentInstance.view.set('mine');fixture.componentInstance.select('entry-a');fixture.detectChanges();
  expect(fixture.nativeElement.textContent).toContain(record.description);
  api.detail.mockReturnValue(throwError(()=>new Error('not found')));fixture.componentInstance.select('unavailable');fixture.detectChanges();
  expect(fixture.nativeElement.textContent).not.toContain(record.description);expect(fixture.nativeElement.querySelector('[role=alert]')).not.toBeNull();
 });
 it('provides feedback text in four languages and Arabic direction',()=>{
  const i18n=TestBed.inject(I18nService);
  for(const language of ['en','tr','de','ar'] as const){i18n.setLanguage(language);fixture.detectChanges();expect(fixture.nativeElement.querySelector('h1').textContent).not.toContain('voice.heading');}
  expect(document.documentElement.dir).toBe('rtl');
 });
 it('offers appreciation and thanks with the explicit central default',async()=>{
  const root=fixture.nativeElement as HTMLElement;
  expect(root.querySelector('option[value="APPRECIATION"]')).not.toBeNull();expect(root.querySelector('option[value="THANKS"]')).not.toBeNull();
  await fill();const kind=root.querySelector('#voice-kind') as HTMLSelectElement;kind.value='THANKS';kind.dispatchEvent(new Event('change',{bubbles:true}));fixture.detectChanges();await fixture.whenStable();await send();
  expect(api.submit.mock.calls[0][0]).toMatchObject({kind:'THANKS',unitId:null});
 });
 it('filters visible results from actual search input with Turkish accents and selects a destination',async()=>{
  const page=fixture.componentInstance;page.units.set([{id:'faculty',name:'İktisadi ve İdari Bilimler Fakültesi',parentId:null,active:true,selectable:true,kind:'UNIT',category:'ACADEMIC'}]);fixture.detectChanges();await fixture.whenStable();
  const input=fixture.nativeElement.querySelector('#voice-unit-search') as HTMLInputElement;input.value='iktisadi idari';input.dispatchEvent(new Event('input',{bubbles:true}));fixture.detectChanges();await fixture.whenStable();fixture.detectChanges();
  const result=fixture.nativeElement.querySelector('.unit-results button') as HTMLButtonElement;expect(result.textContent).toContain('İktisadi');result.click();fixture.detectChanges();await fixture.whenStable();expect(page.draft.unitId).toBe('faculty');expect(page.unitQuery).toBe('');
  input.value='missing xyz';input.dispatchEvent(new Event('input',{bubbles:true}));fixture.detectChanges();await fixture.whenStable();fixture.detectChanges();expect(fixture.nativeElement.querySelector('.unit-results button')).toBeNull();expect(fixture.nativeElement.querySelector('.unit-results p')).not.toBeNull();expect(page.draft.unitId).toBe('faculty');
 });
 it('requires a score or explicit nonrating choice and preserves failed closure response for retry',()=>{
  const page=fixture.componentInstance;const closure={id:'closure-a',state:'REQUESTED',requestedAt:record.createdAt,respondedAt:null,ratingStatus:null,score:null,comment:null};page.selected.set({...record,status:'RESOLVED',caseVersion:1,closure});
  page.answerClosure('CONFIRM');expect(api.answerClosure).not.toHaveBeenCalled();page.benefitKind='DECLINED';page.closureComment='A preserved explanation for closure.';api.answerClosure.mockReturnValueOnce(throwError(()=>new Error('network')));page.answerClosure('CONFIRM');const key=api.answerClosure.mock.calls[0][2];expect(page.answerError()).toBe(true);expect(page.closureComment).toContain('preserved');page.answerClosure('CONFIRM');expect(api.answerClosure.mock.calls[1][2]).toBe(key);expect(api.answerClosure.mock.calls[1][1].score).toBeNull();
 });
 it('requires a reason to request review and distinguishes confirmation from legacy resolution',()=>{const page=fixture.componentInstance;const pending={...record,status:'RESOLVED',caseVersion:1,closure:{id:'closure-a',state:'REQUESTED',requestedAt:record.createdAt,respondedAt:null,ratingStatus:null,score:null,comment:null}};page.selected.set(pending);page.benefitKind='NOT_APPLICABLE';page.answerClosure('REVIEW');expect(api.answerClosure).not.toHaveBeenCalled();page.closureComment='The issue still occurs after the remedy.';page.answerClosure('REVIEW');expect(api.answerClosure.mock.calls[0][1].decision).toBe('REVIEW');expect(page.statusKey(pending)).toBe('voice.status.WAITING_CONFIRMATION');expect(page.statusKey({...record,status:'RESOLVED'})).toBe('voice.status.RESOLVED');});
 it('searches hierarchy paths while preserving the currently selected target',()=>{
  const page=fixture.componentInstance;page.units.set([{id:'group',name:'Academic',parentId:null,active:true,selectable:false,kind:'CATEGORY',category:'ACADEMIC'},{id:'faculty',name:'Faculty',parentId:'group',active:true,selectable:true,kind:'UNIT',category:'ACADEMIC'},{id:'program',name:'Program',parentId:'group',active:true,selectable:true,kind:'PROGRAM',category:'PROGRAMS'},{id:'inactive',name:'Inactive',parentId:null,active:false,selectable:true,kind:'UNIT',category:'ACADEMIC'}]);
  expect(page.targets().map(unit=>unit.id)).toEqual(['faculty','program']);page.unitQuery='Academic';expect(page.targets().length).toBe(2);
  page.draft.unitId='faculty';page.unitQuery='Program';expect(page.targets().map(unit=>unit.id)).toEqual(['faculty','program']);expect(page.unitPath(page.units()[1])).toBe('Academic / Faculty');
 });
 it('submits the chosen unit and displays the saved destination snapshot',async()=>{
  const saved={...record,destination:{type:'UNIT',id:'faculty',unitId:'faculty',unitName:'Original faculty name',unitKind:'UNIT'}};
  api.submit.mockReturnValue(of(saved));fixture.componentInstance.units.set([{id:'faculty',name:'Faculty',parentId:null,active:true,selectable:true,kind:'UNIT',category:'ACADEMIC'}]);await fill();const unit=fixture.nativeElement.querySelector('#voice-unit') as HTMLSelectElement;unit.value='faculty';unit.dispatchEvent(new Event('change',{bubbles:true}));fixture.detectChanges();await fixture.whenStable();await send();
  expect(api.submit.mock.calls[0][0].unitId).toBe('faculty');expect(fixture.nativeElement.textContent).toContain('Original faculty name');
  fixture.componentInstance.units.set([{id:'faculty',name:'Renamed unit',parentId:null,active:true,selectable:true,kind:'UNIT',category:'ACADEMIC'}]);fixture.detectChanges();expect(fixture.nativeElement.textContent).toContain('Original faculty name');
 });
 it('keeps an existing selection and draft when directory refresh fails',async()=>{
  await fill();const page=fixture.componentInstance;page.draft.unitId='faculty';api.units.mockReturnValue(throwError(()=>new Error('directory unavailable')));page.loadUnits();fixture.detectChanges();
  expect(page.unitError()).toBe(true);expect(page.draft.unitId).toBe('faculty');expect(page.draft.description).toBe(record.description);
  page.newFeedback();await fill();await send();expect(api.submit.mock.calls[0][0].unitId).toBeNull();
 });
 it('uses a fresh key for a deliberate new identical submission',async()=>{
  await fill();await send();const first=api.submit.mock.calls[0][1];fixture.componentInstance.newFeedback();fixture.detectChanges();await fixture.whenStable();await fill();await send();expect(api.submit.mock.calls[1][1]).not.toBe(first);
 });
 it('translates positive kinds and routing labels in all four languages',()=>{
  const i18n=TestBed.inject(I18nService);
  for(const language of ['en','tr','de','ar'] as const){i18n.setLanguage(language);for(const key of ['voice.kind.APPRECIATION','voice.kind.THANKS','voice.unit','voice.centralPool','voice.unitsError'])expect(i18n.translate(key)).not.toBe(key);}
 });

 it('filters tracking and ignores an older list response',()=>{
  const page=fixture.componentInstance;const old=new Subject<any>();const latest=new Subject<any>();api.list.mockReturnValueOnce(old).mockReturnValueOnce(latest);page.trackingQuery='NV-00000001';page.trackingState='OPEN';page.applyFilters();page.trackingQuery='updated';page.applyFilters();latest.next({items:[record],total:1,hasNext:false});old.next({items:[],total:0,hasNext:false});expect(page.records()).toEqual([record]);expect(api.list.mock.calls.at(-1)[1].query).toBe('updated');
 });
 it('preserves an additional note after failure and reuses its request key',()=>{
  const page=fixture.componentInstance;page.select(record.id);page.note='More information for the resolution center.';api.ownerNote.mockReturnValueOnce(throwError(()=>new Error('offline')));page.sendNote();expect(page.note).toContain('More information');page.sendNote();expect(api.ownerNote.mock.calls[0][3]).toBe(api.ownerNote.mock.calls[1][3]);expect(page.note).toBe('');
 });
 it('withdraws an assessment without rewriting closure consent and preserves drafts on refresh',()=>{
  const page=fixture.componentInstance;const request={id:'closure-a',state:'CONFIRMED',requestedAt:record.createdAt,respondedAt:record.createdAt,ratingStatus:'RESPONDED',score:8,comment:'Private',assessmentRevision:2};api.detail.mockReturnValue(of({...record,status:'RESOLVED',closure:request}));api.closures.mockReturnValue(of([request]));page.select(record.id);page.editAssessment(request);page.amendComment='An unsaved correction';page.refreshSelected();expect(page.amendComment).toBe('An unsaved correction');page.saveAssessment(request);expect(api.amendAssessment.mock.calls[0][2]).toEqual({revision:2,ratingStatus:'WITHDRAWN',score:null,comment:''});
 });
 it('labels a reopened record as open even with a historical confirmed closure',()=>{
  const page=fixture.componentInstance;expect(page.statusKey({...record,status:'RECEIVED',closureState:'CONFIRMED'})).toBe('voice.status.RECEIVED');
 });

 it('clears previous assessment history when tracking a newly submitted record',()=>{
  const page=fixture.componentInstance;page.closureHistory.set([{id:'old',state:'CONFIRMED',requestedAt:record.createdAt,respondedAt:record.createdAt,ratingStatus:'DECLINED',score:null,comment:null}]);page.trackSubmitted(record);expect(page.closureHistory()).toEqual([]);expect(api.detail).toHaveBeenCalledWith(record.id);
 });

 it('offers all ten usefulness scores and preserves a benefit explanation',async()=>{
  const page=fixture.componentInstance;const request={id:'closure-a',state:'CONFIRMED',requestedAt:record.createdAt,respondedAt:record.createdAt,ratingStatus:'RESPONDED',score:8,comment:'Original benefit explanation',assessmentRevision:1};api.detail.mockReturnValue(of({...record,status:'RESOLVED',closure:request}));api.closures.mockReturnValue(of([request]));page.view.set('mine');page.select(record.id);fixture.detectChanges();await fixture.whenStable();
  const radios=Array.from(fixture.nativeElement.querySelectorAll('input[name="voice-amend-score"]')) as HTMLInputElement[];expect(radios.map(r=>Number(r.value))).toEqual([1,2,3,4,5,6,7,8,9,10]);radios[9].click();fixture.detectChanges();await fixture.whenStable();page.amendComment='The solution saved time and improved access.';page.saveAssessment();expect(api.amendAssessment.mock.calls[0][2]).toMatchObject({score:10,comment:'The solution saved time and improved access.'});
 });

 it('shows pending rating and explanation inside My usefulness assessments',()=>{
  const page=fixture.componentInstance;api.detail.mockReturnValue(of({...record,status:'RESOLVED',closure:{id:'pending',state:'REQUESTED',requestedAt:record.createdAt,respondedAt:null,ratingStatus:null,score:null,comment:null}}));page.view.set('mine');page.select(record.id);fixture.detectChanges();const input=fixture.nativeElement.querySelector('#voice-closure-comment');expect(input).not.toBeNull();const panel=input.closest('section');expect(panel.querySelector('h3').textContent).toBe(TestBed.inject(I18nService).translate('vc.assessments'));expect(panel.querySelectorAll('input[name="voice-benefit-score"]').length).toBe(10);
 });
 it('explains pre-solution eligibility without fabricating a rating',()=>{
  const page=fixture.componentInstance;page.view.set('mine');page.select(record.id);fixture.detectChanges();const preview=fixture.nativeElement.querySelector('#voice-preview-comment');expect(preview.disabled).toBe(true);expect(preview.closest('section').textContent).toContain(TestBed.inject(I18nService).translate('vc.awaitSolution'));expect(api.answerClosure).not.toHaveBeenCalled();
 });
});
