import { TestBed } from '@angular/core/testing';
import { describe,it,expect,vi,afterEach } from 'vitest';
import { FeedbackDetail } from '../nextvoice/nextvoice.service';
import { of,throwError } from 'rxjs';
import { RepresentativesService } from './representatives.service';
import { NextVoiceResponsePageComponent } from './nextvoiceresponse-page.component';
const record:FeedbackDetail={id:'case',trackingNumber:'NV-1',kind:'PROBLEM',title:'Synthetic case',description:'Synthetic description',status:'ASSIGNED',language:'en',createdAt:'2026-12-01T00:00:00Z',caseVersion:1,events:[]};
describe('NextVoiceResponse representative workflow',()=>{
 afterEach(()=>{TestBed.resetTestingModule();localStorage.clear();});
 function setup(){const api={mine:vi.fn(()=>of([])),list:vi.fn(()=>of({items:[record],page:0,hasNext:false})),detail:vi.fn(()=>of(record)),support:vi.fn((_record:FeedbackDetail,_message:string,_key:string)=>of({...record,caseVersion:2}))};TestBed.configureTestingModule({imports:[NextVoiceResponsePageComponent],providers:[{provide:RepresentativesService,useValue:api}]});const fixture=TestBed.createComponent(NextVoiceResponsePageComponent);fixture.detectChanges();return {api,fixture,page:fixture.componentInstance};}
 it('sends support using current case revision and preserves draft and key after failure',()=>{
  const {api,page}=setup();page.select('case');page.message='An internal proposal for the resolution center.';api.support.mockReturnValueOnce(throwError(()=>new Error('network')));page.send();const key=api.support.mock.calls[0][2];expect(page.message).toContain('internal proposal');page.send();expect(api.support.mock.calls[1][2]).toBe(key);expect(api.support.mock.calls[1][0].caseVersion).toBe(1);expect(page.saved()).toBe(true);expect(page.message).toBe('');
 });
 it('has no direct reply or resolution action and cannot submit after resolution',()=>{
  const {api,fixture,page}=setup();page.selected.set({...record,status:'RESOLVED'});page.message='An attempted note after case closure.';page.send();fixture.detectChanges();expect(api.support).not.toHaveBeenCalled();expect(fixture.nativeElement.querySelector('textarea')).toBeNull();expect(fixture.nativeElement.textContent).not.toContain('center.resolve');
 });
 it('shows no case details after a denied selection',()=>{const {api,page}=setup();page.select('case');api.detail.mockReturnValueOnce(throwError(()=>new Error('denied')));page.select('other-case');expect(page.selected()).toBeNull();expect(page.error()).toBe(true);});
});
