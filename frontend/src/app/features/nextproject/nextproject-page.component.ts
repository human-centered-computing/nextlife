import { Component,inject,signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { I18nService } from '../../core/i18n/i18n.service';
import { NextProjectService,Project } from './nextproject.service';
@Component({selector:'app-nextproject',standalone:true,imports:[FormsModule],template:`<section class="page"><h1>NextProject</h1><p>{{t('help')}}</p><label>{{t('search')}}<input [(ngModel)]="query" maxlength="100"></label><button (click)="load()">{{t('search')}}</button>@if(error()){<p role="alert">{{t('error')}}</p>}<div class="grid"><ul>@for(project of projects();track project.id){<li><button (click)="select(project.id)">{{project.title}} · {{t('draft')}}</button></li>}</ul>@if(selected();as project){<article><h2>{{project.title}}</h2><p>{{project.problem}}</p><h3>{{t('baseline')}}</h3><p>{{project.baseline}}</p><h3>{{t('benefit')}}</h3><p>{{project.expected_benefit}}</p><p>{{t('draftHelp')}}</p></article>}</div><button (click)="load(page-1)" [disabled]="page===0">{{t('previous')}}</button><button (click)="load(page+1)" [disabled]="projects().length<50">{{t('next')}}</button></section>`,styles:[`.page{padding:1.5rem}.grid{display:grid;grid-template-columns:1fr 1.4fr;gap:1rem}button,input{padding:.65rem;margin:.3rem;border:1px solid #ccd7e4;border-radius:6px}article p{white-space:pre-wrap}@media(max-width:800px){.grid{grid-template-columns:1fr}}`]})
export class NextProjectPageComponent {
 private readonly api=inject(NextProjectService);readonly i18n=inject(I18nService);readonly projects=signal<Project[]>([]);readonly selected=signal<Project|null>(null);readonly error=signal(false);query='';page=0;private sequence=0;
 constructor(){this.load();}t(key:string){return this.i18n.translate('project.'+key);}
 load(page=0){if(page<0)return;this.page=page;this.error.set(false);this.api.list(this.query.trim(),page).subscribe({next:r=>this.projects.set(r),error:()=>{this.projects.set([]);this.error.set(true);}});}
 select(id:string){const seq=++this.sequence;this.selected.set(null);this.api.detail(id).subscribe({next:r=>{if(seq===this.sequence)this.selected.set(r);},error:()=>this.error.set(true)});}
}
