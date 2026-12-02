import { Component,inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { I18nService } from '../../core/i18n/i18n.service';
import { AiManagementComponent } from './ai-management.component';
import { VoiceAIComponent } from './voice-ai.component';
@Component({selector:'app-nextai',standalone:true,imports:[FormsModule,VoiceAIComponent,AiManagementComponent],template:`<section style="padding:1.5rem"><h1>NextAI</h1><app-ai-management/><details style="margin-top:2rem"><summary>{{i18n.translate('ai.management.legacy')}}</summary><p>{{t('review')}}</p><label>{{t('context')}}<textarea [(ngModel)]="text" maxlength="10000" rows="6" style="display:block;width:100%"></textarea></label><app-voice-ai [text]="text" (draft)="result=$event"/>@if(result){<h2>{{t('reviewedDraft')}}</h2><p style="white-space:pre-wrap">{{result}}</p>}</details></section>`})
export class NextAIPageComponent {readonly i18n=inject(I18nService);text='';result='';t(key:string){return this.i18n.translate('ai.'+key);}}
