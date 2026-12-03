import { Component, effect, inject, signal, untracked } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NextNotifyService, Notice, NotifyPreferences } from './nextnotify.service';
import { I18nService } from '../../core/i18n/i18n.service';
import { NOTIFY_TEXT } from './notify-text';
@Component({selector:'nl-nextnotify-page',standalone:true,imports:[DatePipe,FormsModule],template:`
<section class="notify-page" [attr.dir]="i18n.language()==='ar'?'rtl':'ltr'">
  <header><div><small>NextNotify</small><h1>{{t().title}}</h1><p>{{t().intro}}</p></div><a [href]="supportUrl()">{{t().help}}</a></header>
  <nav><button type="button" [attr.aria-pressed]="tab==='history'" (click)="tab='history'">{{t().all}} <span>{{notify.unread()??'—'}} {{t().unread}}</span></button><button type="button" [attr.aria-pressed]="tab==='preferences'" (click)="loadPreferences()">{{t().preferences}}</button></nav>
  @if(tab==='history'){
    <form class="filters" (ngSubmit)="page=0;load()">
      <label>{{t().search}}<input name="search" [(ngModel)]="search" maxlength="180" type="search"></label>
      <label>{{t().unread}}<select name="status" [(ngModel)]="status"><option value="">{{t().all}}</option><option value="unread">{{t().unread}}</option><option value="read">{{t().read}}</option></select></label>
      <label>{{t().source}}<input name="source" [(ngModel)]="source" placeholder="nextsupport"></label>
      <label>{{t().priority}}<select name="priority" [(ngModel)]="priority"><option value="">{{t().all}}</option><option value="routine">{{t().routine}}</option><option value="action">{{t().action}}</option><option value="critical">{{t().critical}}</option></select></label>
      <label>{{t().from}}<input name="from" type="date" [(ngModel)]="from"></label><label>{{t().to}}<input name="to" type="date" [(ngModel)]="to"></label>
      <button type="submit">{{t().search}}</button>
    </form>
    @if(error()){<p role="alert">{{t().error}}</p><button type="button" (click)="load()">{{t().retry}}</button>}
    @else if(loading()){<p role="status">{{t().loading}}</p>}
    @else{<div class="workspace"><div class="list">
      @for(n of items();track n.id){<button type="button" class="notice" [class.unread]="!n.read_at&&!n.dismissed_at" [attr.aria-pressed]="selected()?.id===n.id" (click)="selected.set(n)"><small>{{n.source}} · {{t()[n.priority]}} · {{n.read_at?t().read:t().unread}}</small><strong>{{n.title}}</strong><p>{{n.preview}}</p><time>{{n.created_at|date:'short'}}</time></button>}
      @empty{<p role="status">{{t().empty}}</p>}
    </div>@if(selected();as n){<aside><h2>{{t().details}}</h2><h3>{{n.title}}</h3><p>{{n.preview}}</p><p>{{t().why}} {{n.source}}</p><p>{{t().readRule}}</p>@if(n.read_at){<p>{{t().readAt}}: {{n.read_at|date:'short'}}</p>}
      @if(notify.link(n);as url){<a class="primary" [href]="url">{{t().open}} →</a>}@else{<p role="alert">{{t().unavailable}}</p>}
      @if(!n.dismissed_at&&!n.read_at){<button type="button" (click)="dismiss(n)">{{t().dismiss}}</button>}
    </aside>}</div>}
    <footer><button type="button" [disabled]="page===0" (click)="page=page-1;load()">{{t().previous}}</button><span>{{page+1}}</span><button type="button" [disabled]="(page+1)*30>=total()" (click)="page=page+1;load()">{{t().next}}</button></footer>
  }@else{
    @if(prefs){<form class="preferences" (ngSubmit)="save()">
      <h2>{{t().preferences}}</h2><p>{{t().channels}}</p><label class="check"><input type="checkbox" name="inApp" [(ngModel)]="prefs.inApp">{{t().inApp}}</label>
      <label>{{t().language}}<select name="language" [(ngModel)]="prefs.language">@for(l of i18n.languages;track l.code){<option [value]="l.code">{{l.label}}</option>}</select></label>
      <fieldset><legend>{{t().module}}</legend>@for(m of moduleNames();track m){<label>{{m}}<select [name]="'module-'+m" [(ngModel)]="prefs.modules[m]"><option value="immediate">{{t().immediate}}</option><option value="off">{{t().off}}</option></select></label>}</fieldset>
      <fieldset><legend>{{t().category}}</legend>@for(c of categoryNames();track c){<label>{{c}}<select [name]="'category-'+c" [(ngModel)]="prefs.categories[c]"><option value="immediate">{{t().immediate}}</option><option value="off">{{t().off}}</option></select></label>}</fieldset>
      <button type="submit" [disabled]="saving()">{{t().save}}</button>
    </form>}@else if(!error()){<p role="status">{{t().loading}}</p>}
  }
  <p role="status" aria-live="polite">{{message()}}</p>
</section>`,styles:[`
.notify-page{display:grid;gap:22px;color:var(--nl-text)}header,nav,footer{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}h1{font-size:30px;margin:8px 0}p{line-height:1.6}small,time{color:var(--nl-muted)}nav{justify-content:flex-start}button,input,select{font:inherit;border:1px solid var(--nl-border);border-radius:8px;padding:10px 12px;background:var(--nl-surface);color:var(--nl-text)}button{cursor:pointer}button:disabled{opacity:.5;cursor:default}button[aria-pressed=true]{border-color:var(--nl-primary)}button:focus-visible,a:focus-visible,input:focus-visible,select:focus-visible{outline:2px solid var(--nl-primary);outline-offset:3px}.filters{display:flex;gap:12px;align-items:end;flex-wrap:wrap}label{display:grid;gap:6px;font-size:13px}.filters input{max-width:190px}.workspace{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(260px,1fr);gap:22px;align-items:start}.list{display:grid;gap:10px}.notice{text-align:start;display:grid;gap:8px;width:100%;padding:18px}.notice p{margin:0}.notice.unread{border-inline-start:4px solid var(--nl-primary)}aside,.preferences{padding:24px;border:1px solid var(--nl-border);border-radius:12px;background:var(--nl-surface)}a{color:var(--nl-primary)}aside button,aside a{display:block;margin-block:14px}.preferences{display:grid;gap:18px;max-width:700px}.check{display:flex;align-items:center}.check input{width:auto}fieldset{border:1px solid var(--nl-border);display:grid;gap:12px;border-radius:8px;padding:18px}@media(max-width:850px){.workspace{grid-template-columns:1fr}.filters label,.filters input{width:100%;max-width:none}}
`]})
export class NextNotifyPageComponent {
  readonly notify=inject(NextNotifyService);readonly i18n=inject(I18nService);
  readonly items=signal<Notice[]>([]);readonly selected=signal<Notice|null>(null);readonly total=signal(0);readonly loading=signal(false);readonly error=signal(false);readonly message=signal('');readonly saving=signal(false);
  tab='history';page=0;search='';status='';source='';priority='';from='';to='';prefs:NotifyPreferences|null=null;private request=0;
  constructor(){effect(()=>{this.notify.revision();untracked(()=>void this.load());});}
  t(){return NOTIFY_TEXT[this.i18n.language()];}
  async load(){const request=++this.request;this.loading.set(true);this.error.set(false);
    try{const r=await this.notify.inbox({page:this.page,size:30,search:this.search,status:this.status,source:this.source,priority:this.priority,from:this.from||undefined,to:this.to?this.to+'T23:59:59.999Z':undefined});if(request!==this.request)return;
      this.items.set(r.items);this.total.set(r.total);const id=this.selected()?.id;this.selected.set(r.items.find(n=>n.id===id)??null);
    }catch{if(request===this.request)this.error.set(true);}finally{if(request===this.request)this.loading.set(false);}}
  async dismiss(n:Notice){try{await this.notify.dismiss(n.id);await this.load();}catch{this.message.set(this.t().dismissError);}}
  moduleNames(){return [...new Set(['nextsupport',...Object.keys(this.prefs?.modules??{}),...this.items().map(n=>n.source)])];}
  categoryNames(){return [...new Set(['status',...Object.keys(this.prefs?.categories??{}),...this.items().map(n=>n.category)])];}
  async loadPreferences(){this.tab='preferences';this.error.set(false);try{this.prefs=await this.notify.preferences();for(const m of this.moduleNames())this.prefs.modules[m]??='immediate';for(const c of this.categoryNames())this.prefs.categories[c]??='immediate';}catch{this.error.set(true);this.message.set(this.t().error);}}
  async save(){if(!this.prefs)return;this.saving.set(true);try{this.prefs=await this.notify.save(this.prefs);this.message.set(this.t().saved);}catch{this.message.set(this.t().saveError);}finally{this.saving.set(false);}}
  supportUrl(){const u=new URL(this.notify.centerUrl());u.pathname='/nextsupport';u.search='module=nextnotify&kind=software-evaluation';return u.href;}
}
