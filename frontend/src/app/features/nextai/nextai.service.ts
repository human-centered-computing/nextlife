import { Injectable,inject } from '@angular/core';
import { HttpContext } from '@angular/common/http';
import { ApiClient } from '../../core/http/api-client.service';
import { SKIP_GLOBAL_ERROR_TOAST } from '../../core/http/api-error.interceptor';
export interface AiPolicy{mode:string;providerConfigured:boolean;requiresHumanReview:boolean;automaticActionsEnabled:boolean;}
export interface AiDraft{draft:string;model:string;requiresHumanReview:boolean;verified:boolean;executedActions:unknown[];}
@Injectable({providedIn:'root'}) export class NextAIService {
 private readonly api=inject(ApiClient);private options(){return {context:new HttpContext().set(SKIP_GLOBAL_ERROR_TOAST,true)};}
 policy(){return this.api.get<AiPolicy>('nextai/policy',this.options());}
 suggest(text:string,language:string){return this.api.post<AiDraft>('nextai/voice/suggest',{text,language},this.options());}
}
