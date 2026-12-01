import { TestBed } from '@angular/core/testing';
import { afterEach,describe,expect,it } from 'vitest';
import { NextRolePageComponent } from './nextrole-page.component';
import { NextRoleService } from './nextrole.service';
import { NextRoleRole } from './nextrole.models';
describe('NextRole module-scoped selection',()=>{
 afterEach(()=>TestBed.resetTestingModule());
 function page(){TestBed.configureTestingModule({providers:[{provide:NextRoleService,useValue:{}}]});return TestBed.runInInjectionContext(()=>new NextRolePageComponent());}
 function role(code:string,applicationCode:string):NextRoleRole{return {code,applicationCode,name:code,description:'synthetic',applicationName:applicationCode,riskLevel:'LOW',approvalRequired:false};}
 it('keeps portal roles out of another module assignment list',()=>{
  const instance=page();instance.roles.set([role('NEXTLIFE_ADMIN','nextlife'),role('nextorg.view','nextorg')]);instance.assignmentApplication='nextorg';expect(instance.assignmentRoleOptions().map(r=>r.code)).toEqual(['nextorg.view']);
 });
 it('shows separately registered planned modules without OIDC client duplicates',()=>{
  const instance=page();instance.roles.set([role('nextledger.view','nextledger'),role('nextorg.view','nextorg')]);instance.applications.set([{code:'nextledger',name:'NextLedger',icon:'LE',readiness:'PLANNED'},{code:'nextorg',name:'NextOrg',icon:'OR'}]);expect(instance.assignmentApplicationOptions().map(a=>a.code)).toEqual(['nextledger','nextorg']);
 });
 it('resets a stale role when the selected module changes',()=>{
  const instance=page();instance.roles.set([role('nextorg.view','nextorg')]);instance.assignmentApplication='nextorg';instance.assignmentRoleCode='NEXTLIFE_ADMIN';instance.syncAssignmentRole();expect(instance.assignmentRoleCode).toBe('nextorg.view');
 });
});
