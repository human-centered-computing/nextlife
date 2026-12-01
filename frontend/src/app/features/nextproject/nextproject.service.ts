import { Injectable,inject } from '@angular/core';
import { HttpContext } from '@angular/common/http';
import { ApiClient } from '../../core/http/api-client.service';
import { SKIP_GLOBAL_ERROR_TOAST } from '../../core/http/api-error.interceptor';
export interface Project{id:string;title:string;status:string;problem?:string;baseline?:string;expected_benefit?:string;}
@Injectable({providedIn:'root'}) export class NextProjectService {
 private readonly api=inject(ApiClient);private options(key?:string){return {context:new HttpContext().set(SKIP_GLOBAL_ERROR_TOAST,true),headers:key?{'Idempotency-Key':key}:undefined};}
 list(query='',page=0){return this.api.get<Project[]>('nextproject/projects',{...this.options(),params:{query,page}});}
 detail(id:string){return this.api.get<Project>('nextproject/projects/'+encodeURIComponent(id),this.options());}
 linked(id:string){return this.api.get<Project[]>('nextproject/feedback/'+encodeURIComponent(id)+'/projects',this.options());}
 create(draft:{title:string;problem:string;baseline:string;expectedBenefit:string;feedbackId:string;reason:string},key:string){return this.api.post<Project>('nextproject/projects',draft,this.options(key));}
 link(id:string,feedbackId:string,reason:string){return this.api.post<Project>('nextproject/projects/'+encodeURIComponent(id)+'/feedback',{feedbackId,reason},this.options());}
}
