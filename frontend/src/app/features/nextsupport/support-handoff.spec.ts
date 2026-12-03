import { NextNotifyService } from '../nextnotify/nextnotify.service';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { BehaviorSubject, Subject, of } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NextSupportPageComponent } from './nextsupport-page.component';
import { NextSupportService } from './nextsupport.service';
import { SupportCatalogItem } from './nextsupport.models';
import { supportModuleId } from './support-handoff';
describe('module software-error handoff',()=>{
 let categories:Subject<SupportCatalogItem[]>;let services:Subject<SupportCatalogItem[]>;let params:BehaviorSubject<ReturnType<typeof convertToParamMap>>;
 let page:NextSupportPageComponent;
 beforeEach(()=>{
  localStorage.clear();categories=new Subject();services=new Subject();params=new BehaviorSubject(convertToParamMap({module:'nextlog',kind:'software-error'}));
  const api={categories:()=>categories,services:()=>services,tickets:()=>of({items:[]}),dashboard:()=>of({openCount:0,byStatus:[],byPriority:[]})};
  TestBed.configureTestingModule({providers:[{provide:NextSupportService,useValue:api},{provide:NextNotifyService,useValue:{acknowledge:vi.fn().mockResolvedValue(undefined)}},{provide:ActivatedRoute,useValue:{queryParamMap:params,snapshot:{get queryParamMap(){return params.value;}}}}]});
  page=TestBed.runInInjectionContext(()=>new NextSupportPageComponent());page.ngOnInit();
 });
 afterEach(()=>{TestBed.resetTestingModule();localStorage.clear();});
 function load(){categories.next([{code:'TECHNICAL_INCIDENT',name:'Technical incident'}]);categories.complete();services.next(['NextID','NextLog','NextContribution','NextSupport'].map(code=>({code,name:code})));services.complete();}
 it('waits for catalog and then selects the origin module and incident category',()=>{
  expect(page.softwareErrorMode()).toBe(false);load();expect(page.draft.service).toBe('NextLog');expect(page.draft.category).toBe('TECHNICAL_INCIDENT');expect(page.softwareErrorMode()).toBe(true);expect(page.draft.description).toBe('');
 });
 it('uses the latest navigation context when catalog responses arrive late',()=>{
  params.next(convertToParamMap({module:'nextcontribution',kind:'software-error'}));load();expect(page.draft.service).toBe('NextContribution');
 });
 it('rejects a service absent from the server catalog',()=>{
  params.next(convertToParamMap({module:'../../outside',kind:'software-error'}));load();expect(page.draft.service).toBe('NextID');expect(page.softwareErrorMode()).toBe(false);expect(page.contextNotice()).toBeTruthy();
 });
 it('preserves a typed report when an in-place navigation requests a different module',()=>{
  load();page.draft.title='My unsaved error';page.draft.description='Reproduction steps';params.next(convertToParamMap({module:'nextcontribution',kind:'software-error'}));expect(page.draft.service).toBe('NextLog');expect(page.draft.title).toBe('My unsaved error');expect(page.draft.description).toBe('Reproduction steps');expect(page.contextNotice()).toBeTruthy();
 });
 it('carries no query values, record IDs or tokens from the source page',()=>{
  expect(supportModuleId('/nextlog/private-record?token=secret#details')).toBe('nextlog');expect(supportModuleId('/home/nextcontribution?search=private')).toBe('nextcontribution');expect(supportModuleId('/home')).toBe('nextlife');expect(supportModuleId('/','nextsupport')).toBe('nextsupport');
 });
});
