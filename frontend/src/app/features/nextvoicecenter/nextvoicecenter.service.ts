import { Injectable,inject } from '@angular/core';
import { HttpContext } from '@angular/common/http';
import { ApiClient } from '../../core/http/api-client.service';
import { SKIP_GLOBAL_ERROR_TOAST } from '../../core/http/api-error.interceptor';
import { FeedbackDetail,FeedbackDraft,FeedbackPage } from '../nextvoice/nextvoice.service';
export interface Beneficiary {id:string;username:string;displayName:string;}
@Injectable({providedIn:'root'})
export class NextVoiceCenterService {
 private readonly api=inject(ApiClient);private readonly root='nextvoice/center/feedback';
 private options(key?:string){return {context:new HttpContext().set(SKIP_GLOBAL_ERROR_TOAST,true),headers:key?{'Idempotency-Key':key}:undefined};}
 list(status:string,page=0){return this.api.get<FeedbackPage>(this.root,{...this.options(),params:{status:status||undefined,page,size:20}});}
 detail(id:string){return this.api.get<FeedbackDetail>(this.root+'/'+encodeURIComponent(id),this.options());}
 people(query:string){return this.api.get<Beneficiary[]>(this.root+'/beneficiaries',{...this.options(),params:{query}});}
 create(beneficiaryId:string,feedback:FeedbackDraft,key:string){return this.api.post<FeedbackDetail>(this.root,{beneficiaryId,feedback},this.options(key));}
 act(id:string,operation:'assign'|'respond'|'resolve',data:{version:number;message:string;unitId?:string},key:string){return this.api.post<FeedbackDetail>(this.root+'/'+encodeURIComponent(id)+'/'+operation,data,this.options(key));}
}
