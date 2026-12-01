import { TestBed,ComponentFixture } from '@angular/core/testing';
import { beforeEach,afterEach,describe,it,expect,vi } from 'vitest';
import { of,Subject,throwError } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../core/auth/auth.service';
import { I18nService } from '../../core/i18n/i18n.service';
import { NextVoiceService,FeedbackDetail } from '../nextvoice/nextvoice.service';
import { NextVoiceCenterService } from './nextvoicecenter.service';
import { NextVoiceCenterPageComponent } from './nextvoicecenter-page.component';
const record:FeedbackDetail={id:'case-a',trackingNumber:'NV-00000001',kind:'PROBLEM',title:'Synthetic center case',description:'Synthetic case text only.',status:'RECEIVED',language:'en',createdAt:'2026-12-01T00:00:00Z',caseVersion:0,createdVia:'SELF',events:[]};
describe('NextVoiceCenter operator workflow',()=>{
 let fixture:ComponentFixture<NextVoiceCenterPageComponent>;let roles:Set<string>;let api:{list:ReturnType<typeof vi.fn>;detail:ReturnType<typeof vi.fn>;people:ReturnType<typeof vi.fn>;create:ReturnType<typeof vi.fn>;act:ReturnType<typeof vi.fn>};
 beforeEach(async()=>{
  localStorage.clear();roles=new Set(['nextvoice.center.view']);api={list:vi.fn(()=>of({items:[record],page:0,pageSize:20,total:1,hasNext:false})),detail:vi.fn(()=>of(record)),people:vi.fn(()=>of([{id:'person-a',username:'synthetic',displayName:'Synthetic person'}])),create:vi.fn(()=>of({...record,createdVia:'NEXTVOICE_CENTER',beneficiaryLabel:'Synthetic person'})),act:vi.fn(()=>of({...record,status:'RESOLVED',caseVersion:1}))};
  TestBed.configureTestingModule({imports:[NextVoiceCenterPageComponent],providers:[{provide:NextVoiceCenterService,useValue:api},{provide:NextVoiceService,useValue:{units:()=>of({institutionId:'synthetic',units:[{id:'unit-a',name:'Synthetic unit',parentId:null,active:true,selectable:true,kind:'UNIT',category:'ACADEMIC'}]})}},{provide:AuthService,useValue:{hasPermission:(permission:string)=>roles.has(permission)}}]});
  fixture=TestBed.createComponent(NextVoiceCenterPageComponent);fixture.detectChanges();await fixture.whenStable();
 });
 afterEach(()=>{TestBed.resetTestingModule();localStorage.clear();document.documentElement.dir='ltr';});
 it('keeps view-only operators from creating or mutating cases',()=>{
  const page=fixture.componentInstance;page.select(record.id);page.message='A sufficiently detailed response.';page.unitId='unit-a';page.act('assign');page.act('respond');page.act('resolve');page.openCreate();expect(api.act).not.toHaveBeenCalled();expect(page.createMode).toBe(false);
 });
 it('sends revision and blocks duplicate actions while pending',()=>{
  roles.add('nextvoice.center.assign');const pending=new Subject<FeedbackDetail>();api.act.mockReturnValue(pending);const page=fixture.componentInstance;page.select(record.id);page.unitMessage='Please investigate this synthetic issue.';page.unitId='unit-a';page.act('assign');page.act('assign');expect(api.act).toHaveBeenCalledTimes(1);expect(api.act.mock.calls[0][2]).toMatchObject({version:0,unitId:'unit-a'});pending.next({...record,status:'ASSIGNED',caseVersion:1});pending.complete();
 });
 it('preserves response text and request key after failure',()=>{
  roles.add('nextvoice.center.respond');api.act.mockReturnValue(throwError(()=>new HttpErrorResponse({status:409})));const page=fixture.componentInstance;page.select(record.id);page.message='A draft response that must be preserved.';page.act('respond');const key=api.act.mock.calls[0][3];expect(page.message).toContain('must be preserved');expect(page.error()).toBeTruthy();page.act('respond');expect(api.act.mock.calls[1][3]).toBe(key);
 });
 it('creates for an explicitly selected registered beneficiary without client-set provenance',()=>{
  roles.add('nextvoice.center.create');const page=fixture.componentInstance;page.openCreate();page.personQuery='sy';page.searchPeople();expect(page.people().length).toBe(1);page.beneficiaryId='person-a';page.draft.title='Synthetic on-behalf case';page.draft.description='A complete synthetic description for a registered person.';page.create();
  expect(api.create.mock.calls[0][0]).toBe('person-a');expect(api.create.mock.calls[0][1].createdVia).toBeUndefined();expect(page.selected()?.createdVia).toBe('NEXTVOICE_CENTER');
 });
 it('preselects original unit, prefers current assignment and keeps unit messages separate from user replies',()=>{
  roles.add('nextvoice.center.assign');roles.add('nextvoice.center.respond');const page=fixture.componentInstance;
  api.detail.mockReturnValue(of({...record,destination:{type:'UNIT',id:'unit-a',unitId:'unit-a',unitName:'Original unit',unitKind:'UNIT'}}));page.select(record.id);expect(page.unitId).toBe('unit-a');
  page.message='Direct response to the feedback owner.';page.act('assign');expect(api.act).not.toHaveBeenCalled();page.unitMessage='Please investigate within the selected unit.';page.act('assign');expect(api.act.mock.calls[0][2].message).toContain('investigate');expect(page.message).toContain('Direct response');expect(page.unitMessage).toBe('');
  api.detail.mockReturnValue(of({...record,destination:{type:'UNIT',unitId:'original'},assignment:{unitId:'unit-a'}}));page.select(record.id);expect(page.unitId).toBe('unit-a');
 });
 it('renders the automatic center origin and translations in four languages',()=>{
  roles.add('nextvoice.center.create');fixture.componentInstance.openCreate();fixture.changeDetectorRef.markForCheck();fixture.detectChanges();
  for(const language of ['en','tr','de','ar'] as const){TestBed.inject(I18nService).setLanguage(language);fixture.detectChanges();expect(fixture.nativeElement.querySelector('h1').textContent).not.toContain('center.');expect(fixture.nativeElement.querySelector('.source').textContent).not.toContain('voice.');}
  expect(fixture.nativeElement.querySelector('input[name=createdVia]')).toBeNull();expect(document.documentElement.dir).toBe('rtl');
 });
 it('does not permit mutations of resolved cases',()=>{
  roles.add('nextvoice.center.resolve');roles.add('nextvoice.center.assign');const page=fixture.componentInstance;page.selected.set({...record,status:'RESOLVED',caseVersion:2});page.message='A new action after closure is not allowed.';page.unitId='unit-a';page.act('assign');page.act('resolve');expect(api.act).not.toHaveBeenCalled();
 });
});
