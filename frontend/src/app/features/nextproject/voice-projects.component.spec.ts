import { TestBed } from '@angular/core/testing';
import { afterEach,describe,it,expect,vi } from 'vitest';
import { of,throwError } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { VoiceProjectsComponent } from './voice-projects.component';
import { NextProjectService } from './nextproject.service';
describe('Feedback project linkage',()=>{
 afterEach(()=>TestBed.resetTestingModule());
 it('preserves a failed creation draft and idempotency key and binds the server feedback reference',()=>{
  const api={linked:vi.fn(()=>of([])),create:vi.fn((_draft:unknown,_key:string)=>of({id:'project',title:'Draft',status:'DRAFT'})),list:vi.fn(()=>of([])),link:vi.fn(()=>of({}))};TestBed.configureTestingModule({imports:[VoiceProjectsComponent],providers:[{provide:NextProjectService,useValue:api},{provide:AuthService,useValue:{hasPermission:()=>true}}]});const fixture=TestBed.createComponent(VoiceProjectsComponent);fixture.componentRef.setInput('feedbackId','case-a');fixture.detectChanges();const page=fixture.componentInstance;page.title='Transformation';page.problem='A structural problem with access.';page.baseline='Baseline not yet measured';page.benefit='Improved participant access';page.reason='Case exposes a structural problem.';api.create.mockReturnValueOnce(throwError(()=>new Error('unavailable')));page.create();expect(page.title).toBe('Transformation');const key=api.create.mock.calls[0][1];page.create();expect(api.create.mock.calls[1][1]).toBe(key);expect(api.create.mock.calls[1][0]).toMatchObject({feedbackId:'case-a'});
 });
});
