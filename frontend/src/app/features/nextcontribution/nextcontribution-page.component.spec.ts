import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AuthService, mapNextLifeToken } from '../../core/auth/auth.service';
import { NextContributionPageComponent, Contribution } from './nextcontribution-page.component';
describe('NextContribution shared shell contract',()=>{
 let api:HttpTestingController;let page:NextContributionPageComponent;
 beforeEach(async()=>{
  localStorage.removeItem('nextlife.language');
  TestBed.configureTestingModule({providers:[provideHttpClient(),provideHttpClientTesting(),{provide:AuthService,useValue:{user:()=>({id:'verified-subject',realmRoles:['nextcontribution.view','nextcontribution.create','nextcontribution.update']})}}]});
  api=TestBed.inject(HttpTestingController);page=TestBed.runInInjectionContext(()=>new NextContributionPageComponent());api.expectOne('/api/nextcontribution/contributions').flush([]);await Promise.resolve();
 });
 afterEach(()=>{api.verify();localStorage.removeItem('nextlife.language');});
 it('binds submissions to the verified shell identity and keeps event IDs stable on retry',async()=>{
  page.open();page.draft['title']='Synthetic';page.draft['projectId']='synthetic';page.draft['groupedCommitRefs']='commit-a\ncommit-b';page.segments[0].role='AUTHOR';page.segments[0].workSegment='Synthetic';const event=page.eventId;
  const saving=page.save();const req=api.expectOne('/api/nextcontribution/contributions');expect(req.request.body.uploaderActorId).toBe('verified-subject');expect(req.request.body.contribution.groupedCommitRefs).toEqual(['commit-a','commit-b']);expect(req.request.body.eventId).toBe(event);req.flush({}, {status:503,statusText:'Unavailable'});await saving;expect(page.editor).toBe(true);expect(page.eventId).toBe(event);expect(page.error()).toContain('503');
 });
 it('does not grant independent review or AI authorship by implication',()=>{
  expect(page.can('review')).toBe(false);page.open();const segment=page.segments[0];segment.humanAuthorshipDeclared=true;segment.actorType='AI_WORKLOAD';page.segmentType(segment);expect(segment.humanAuthorshipDeclared).toBe(false);
  const user=mapNextLifeToken({sub:'alias',realm_access:{roles:['NEXTID_ADMIN']},groups:['/apps/nextcontribution/viewers']});const context={userState:()=>user} as unknown as AuthService;expect(AuthService.prototype.hasPermission.call(context,'nextcontribution.view')).toBe(false);
 });
 it('preserves unverified attribution despite a committed ledger snapshot',async()=>{
  const record={contributionId:'synthetic',verificationStatus:'DECLARED_UNVERIFIED'} as Contribution;const choosing=page.choose(record);
  api.expectOne('/api/nextcontribution/contributions/synthetic').flush(record);api.expectOne('/api/nextcontribution/contributions/synthetic/ledger').flush({anchors:[{status:'COMMITTED',proofVerified:false}],integrity:{integrityAnchored:true,proofVerified:false}});await choosing;
  expect(page.selected()?.verificationStatus).toBe('DECLARED_UNVERIFIED');expect(page.ledger()?.integrity.proofVerified).toBe(false);
 });
});
