import { Component,inject,signal,Input,Output,EventEmitter } from '@angular/core';
import { finalize } from 'rxjs';
import { NextAIService,AiPolicy } from './nextai.service';
import { I18nService } from '../../core/i18n/i18n.service';
@Component({selector:'app-voice-ai',standalone:true,template:`<section class="ai"><h3>{{t('heading')}}</h3><p>{{t('review')}}</p>@if(policy();as config){<p>{{config.providerConfigured?t('ready'):t('waiting')}}</p><button (click)="generate()" [disabled]="pending()||!config.providerConfigured||text.trim().length<10">{{t('generate')}}</button>}@if(error()){<p role="alert">{{t('error')}}</p>}@if(suggestion()){<p class="draft">{{suggestion()}}</p><button (click)="use()" [disabled]="pending()">{{t('use')}}</button>}</section>`,styles:[`.ai{padding:1rem;border:1px solid #cbd8e6;border-radius:10px;margin-block:1rem}.draft{white-space:pre-wrap}button{padding:.7rem}`]})
export class VoiceAIComponent {
 private readonly api=inject(NextAIService);readonly i18n=inject(I18nService);private inputText='';@Input() set text(value:string){if(value!==this.inputText){this.inputText=value;this.suggestion.set('');}}get text(){return this.inputText;}@Output() draft=new EventEmitter<string>();readonly policy=signal<AiPolicy|null>(null);readonly pending=signal(false);readonly error=signal(false);readonly suggestion=signal('');
 constructor(){this.api.policy().subscribe({next:r=>this.policy.set(r),error:()=>this.error.set(true)});}t(key:string){return this.i18n.translate('ai.'+key);}
 generate(){if(this.pending()||!this.policy()?.providerConfigured||this.text.trim().length<10)return;this.pending.set(true);this.error.set(false);const source=this.text;this.suggestion.set('');this.api.suggest(source,this.i18n.language()).pipe(finalize(()=>this.pending.set(false))).subscribe({next:r=>{if(this.text===source&&r.requiresHumanReview&&!r.verified&&r.executedActions.length===0)this.suggestion.set(r.draft);else this.error.set(true);},error:()=>this.error.set(true)});}
 use(){if(this.suggestion()&&!this.pending())this.draft.emit(this.suggestion());}
}
