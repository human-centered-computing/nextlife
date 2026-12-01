import { Injectable,inject } from '@angular/core';
import { HttpContext } from '@angular/common/http';
import { ApiClient } from '../../core/http/api-client.service';
import { SKIP_GLOBAL_ERROR_TOAST } from '../../core/http/api-error.interceptor';
import { FeedbackDetail,FeedbackPage } from '../nextvoice/nextvoice.service';
import { Beneficiary } from '../nextvoicecenter/nextvoicecenter.service';
export interface Membership{id:string;unitId:string;unitName:string;unitKind:string;userId:string;displayName:string;active:boolean;version:number;}
@Injectable({providedIn:'root'})
export class RepresentativesService {
 private readonly api=inject(ApiClient);private options(key?:string){return {context:new HttpContext().set(SKIP_GLOBAL_ERROR_TOAST,true),headers:key?{'Idempotency-Key':key}:undefined};}
 managed(unitId:string){return this.api.get<Membership[]>('nextvoice/center/representatives',{...this.options(),params:{unitId}});}
 people(query:string){return this.api.get<Beneficiary[]>('nextvoice/center/representatives/people',{...this.options(),params:{query}});}
 add(unitId:string,userId:string){return this.api.post<Membership>('nextvoice/center/representatives',{unitId,userId},this.options());}
 state(row:Membership){return this.api.put<Membership>('nextvoice/center/representatives/'+encodeURIComponent(row.id),{version:row.version,active:!row.active},this.options());}
 mine(){return this.api.get<Membership[]>('nextvoice/representative/memberships',this.options());}
 list(page=0){return this.api.get<FeedbackPage>('nextvoice/representative/feedback',{...this.options(),params:{page,size:20}});}
 detail(id:string){return this.api.get<FeedbackDetail>('nextvoice/representative/feedback/'+encodeURIComponent(id),this.options());}
 support(record:FeedbackDetail,message:string,key:string){return this.api.post<FeedbackDetail>('nextvoice/representative/feedback/'+encodeURIComponent(record.id)+'/support',{version:record.caseVersion??0,message},this.options(key));}
}
