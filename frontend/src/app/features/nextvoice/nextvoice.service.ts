import { Injectable, inject } from '@angular/core';
import { HttpContext } from '@angular/common/http';
import { ApiClient } from '../../core/http/api-client.service';
import { SKIP_GLOBAL_ERROR_TOAST } from '../../core/http/api-error.interceptor';
import { Observable } from 'rxjs';

export type FeedbackKind = 'PROBLEM' | 'SUGGESTION' | 'REQUEST' | 'COMPLAINT' | 'OBJECTION' | 'OTHER' | 'APPRECIATION' | 'THANKS';
export interface FeedbackDraft { kind: FeedbackKind; title: string; description: string; language: string; unitId?:string|null; }
export interface FeedbackSummary { id: string; trackingNumber: string; kind: FeedbackKind; title: string; status: string; language: string; createdAt: string; destination?:FeedbackDestination;caseVersion?:number;assignment?:FeedbackDestination|null;createdVia?:string;beneficiaryLabel?:string|null;closureState?:string|null; }
export interface ClosureRequest {id:string;state:string;requestedAt:string;respondedAt:string|null;ratingStatus:string|null;score:number|null;comment:string|null;assessmentRevision?:number;assessmentUpdatedAt?:string|null;}
export interface FeedbackDetail extends FeedbackSummary { description: string; events?:CaseAction[];closure?:ClosureRequest|null; }
export interface FeedbackPage { items: FeedbackSummary[]; page: number; pageSize: number; total: number; hasNext: boolean; }

export interface CaseAction {operation:string;message:string|null;audience?:'SUBMITTER'|'UNIT'|'CENTER';origin?:'OWNER'|'CENTER'|'UNIT';unitName:string|null;unitKind:string|null;createdAt:string;caseVersion:number;}
export interface FeedbackDestination {type:'CENTRAL'|'UNIT';id:string;unitId:string|null;unitName:string|null;unitKind:string|null;}
export interface RoutingUnit {id:string;name:string;parentId:string|null;kind:string;category:string;active:boolean;selectable:boolean;}
export interface RoutingDirectory {institutionId:string;units:RoutingUnit[];}
@Injectable({ providedIn: 'root' })
export class NextVoiceService {
  private readonly api = inject(ApiClient);
  units():Observable<RoutingDirectory> {return this.api.get<RoutingDirectory>('nextvoice/units',{context:this.context()});}
  list(page = 0,filters:{query?:string;kind?:string;state?:string}={}): Observable<FeedbackPage> {
    return this.api.get<FeedbackPage>('nextvoice/feedback', { params: { page, size: 20,...filters }, context: this.context() });
  }
  detail(id: string): Observable<FeedbackDetail> {
    return this.api.get<FeedbackDetail>('nextvoice/feedback/' + encodeURIComponent(id), { context: this.context() });
  }
  submit(draft: FeedbackDraft, requestKey: string): Observable<FeedbackDetail> {
    return this.api.post<FeedbackDetail>('nextvoice/feedback', draft, { context: this.context(), headers: { 'Idempotency-Key': requestKey } });
  }
  answerClosure(record:FeedbackDetail,answer:{version:number;decision:string;ratingStatus:string;score:number|null;comment:string},key:string):Observable<FeedbackDetail>{return this.api.post<FeedbackDetail>('nextvoice/feedback/'+encodeURIComponent(record.id)+'/closure/'+encodeURIComponent(record.closure!.id),answer,{context:this.context(),headers:{'Idempotency-Key':key}});}
  summary(){return this.api.get<{total:number;open:number;waiting:number;closed:number;legacyResolved:number}>('nextvoice/feedback/summary',{context:this.context()});}
  closures(id:string){return this.api.get<ClosureRequest[]>('nextvoice/feedback/'+encodeURIComponent(id)+'/closures',{context:this.context()});}
  assessmentHistory(id:string,requestId:string){return this.api.get<{revision:number;ratingStatus:string;score:number|null;comment:string|null;createdAt:string}[]>('nextvoice/feedback/'+encodeURIComponent(id)+'/closure/'+encodeURIComponent(requestId)+'/revisions',{context:this.context()});}
  amendAssessment(id:string,request:ClosureRequest,answer:{revision:number;ratingStatus:string;score:number|null;comment:string},key:string){return this.api.put<FeedbackDetail>('nextvoice/feedback/'+encodeURIComponent(id)+'/closure/'+encodeURIComponent(request.id)+'/assessment',answer,{context:this.context(),headers:{'Idempotency-Key':key}});}
  ownerNote(record:FeedbackDetail,message:string,reopen:boolean,key:string){return this.api.post<FeedbackDetail>('nextvoice/feedback/'+encodeURIComponent(record.id)+(reopen?'/reopen':'/supplements'),{version:record.caseVersion??0,message},{context:this.context(),headers:{'Idempotency-Key':key}});}
  private context() { return new HttpContext().set(SKIP_GLOBAL_ERROR_TOAST, true); }
}
