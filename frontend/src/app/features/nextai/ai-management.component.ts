import { Component, OnInit, inject, signal } from '@angular/core';
import { I18nService } from '../../core/i18n/i18n.service';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { ApiClient } from '../../core/http/api-client.service';
import { AuthService } from '../../core/auth/auth.service';

type ProviderType = 'OPENAI'|'GEMINI'|'ANTHROPIC'|'LOCAL';
type Transport = 'API'|'CODEX_CLI'|'GEMINI_CLI'|'LOCAL'|'HYBRID';
interface Provider { name:string; type:ProviderType; enabled:boolean; }
interface Model { name:string; providerId:string; remoteId:string; enabled:boolean; }
interface Connection { name:string; providerId:string; type:Transport; endpoint:string; secretRef:string; enabled:boolean; approved:boolean; primaryConnectionId:string; fallbackConnectionId:string; fallbackModelId:string; }
interface Health { healthy:boolean; code?:string; latencyMs:number; checkedAt:string; fallbackUsed?:boolean; }
@Component({selector:'app-ai-management',standalone:true,imports:[FormsModule],template:`
<section class="management" aria-labelledby="management-heading">
 <h2 id="management-heading">{{t('heading')}}</h2>
 <p>{{t('intro')}}</p>
 <nav [attr.aria-label]="t('navigation')">@for(item of menus;track item){<button type="button" [disabled]="busy()||!activeMenus.includes(item)" [class.selected]="tab()===item" [attr.aria-pressed]="tab()===item" (click)="selectTab(item)">{{item}} @if(!activeMenus.includes(item)){<small>{{t('planned')}}</small>}</button>}</nav>
 @if(error()){<p role="alert" class="error">{{error()}}</p>}
 @if(notice()){<p role="status">{{notice()}}</p>}
 @if(loading()){<p role="status">{{t('loading')}}</p>} @else {
 <div class="columns"><div>
 <h3>{{tab()}}</h3>
 @if(tab()==='Providers'){
 @for(item of providerEntries();track item[0]){<button class="record" [disabled]="busy()" (click)="editProvider(item[0],item[1])"><strong>{{item[1].name}}</strong><span>{{item[1].type}} · {{item[1].enabled?t('enabled'):t('disabled')}}</span></button>} @empty{<p>{{t('noProviders')}}</p>}
 }
 @if(tab()==='Models'){
 @for(item of modelEntries();track item[0]){<button class="record" [disabled]="busy()" (click)="editModel(item[0],item[1])"><strong>{{item[1].name}}</strong><span>{{item[1].remoteId}} · {{item[1].enabled?t('enabled'):t('disabled')}}</span></button>} @empty{<p>{{t('noModels')}}</p>}
 }
 @if(tab()==='Connections'){
 @for(item of connectionEntries();track item[0]){<button class="record" [disabled]="busy()" (click)="editConnection(item[0],item[1])"><strong>{{item[1].name}}</strong><span>{{item[1].type}} · {{item[1].approved?t('approved'):t('pending')}} · {{item[1].enabled?t('enabled'):t('disabled')}}</span></button>} @empty{<p>{{t('noConnections')}}</p>}
 }
 </div><div>
 @if(canManage()){
 <button type="button" [disabled]="busy()" (click)="reset()">{{t('new')}}</button>
 <form (ngSubmit)="save()" #editor="ngForm">
 <label>{{t('id')}}<input name="id" [(ngModel)]="id" required pattern="[a-z0-9][a-z0-9-]{0,63}" [readOnly]="editing" maxlength="64"></label>
 @if(tab()==='Providers'){
 <label>{{t('name')}}<input name="name" [(ngModel)]="provider.name" required maxlength="100"></label>
 <label>{{t('providerType')}}<select name="providerType" [(ngModel)]="provider.type">@for(type of providerTypes;track type){<option [value]="type">{{type}}</option>}</select></label>
 <label class="check"><input type="checkbox" name="enabled" [(ngModel)]="provider.enabled">{{t('enabled')}}</label>
 }
 @if(tab()==='Models'){
 <label>{{t('name')}}<input name="name" [(ngModel)]="model.name" required maxlength="100"></label>
 <label>{{t('provider')}}<select name="providerId" [(ngModel)]="model.providerId" required><option value="">{{t('choose')}}</option>@for(item of providerEntries();track item[0]){<option [value]="item[0]">{{item[1].name}}</option>}</select></label>
 <label>{{t('remoteId')}}<input name="remoteId" [(ngModel)]="model.remoteId" required maxlength="150" pattern="[a-zA-Z0-9][a-zA-Z0-9._:/-]{0,149}"></label>
 <label class="check"><input type="checkbox" name="enabled" [(ngModel)]="model.enabled">{{t('enabled')}}</label>
 }
 @if(tab()==='Connections'){
 <label>{{t('name')}}<input name="name" [(ngModel)]="connection.name" required maxlength="100"></label>
 <label>{{t('provider')}}<select name="providerId" [(ngModel)]="connection.providerId" (ngModelChange)="setEndpoint()" required><option value="">{{t('choose')}}</option>@for(item of providerEntries();track item[0]){<option [value]="item[0]">{{item[1].name}}</option>}</select></label>
 <label>{{t('transport')}}<select name="type" [(ngModel)]="connection.type" (ngModelChange)="setEndpoint()">@for(type of transports;track type){<option [value]="type">{{type}}</option>}</select></label>
 @if(connection.type==='API'||connection.type==='LOCAL'){
 <label>{{t('endpoint')}}<input name="endpoint" [(ngModel)]="connection.endpoint" required maxlength="300"></label>
 }
 @if(connection.type!=='LOCAL'&&connection.type!=='HYBRID'){
 <label>{{t('secret')}}<input name="secretRef" [(ngModel)]="connection.secretRef" required pattern="NEXTAI_SECRET_[A-Z0-9_]{1,80}" placeholder="NEXTAI_SECRET_OPENAI"></label>
 <p class="hint">{{t('secretHint')}}</p>
 }
 @if(connection.type==='HYBRID'){
 <label>{{t('primary')}}<select name="primary" [(ngModel)]="connection.primaryConnectionId" required><option value="">{{t('choose')}}</option>@for(item of leafConnections();track item[0]){<option [value]="item[0]">{{item[1].name}}</option>}</select></label>
 <label>{{t('fallback')}}<select name="fallback" [(ngModel)]="connection.fallbackConnectionId" required><option value="">{{t('choose')}}</option>@for(item of leafConnections();track item[0]){<option [value]="item[0]">{{item[1].name}}</option>}</select></label>
 <label>{{t('fallbackModel')}}<select name="fallbackModel" [(ngModel)]="connection.fallbackModelId" required><option value="">{{t('choose')}}</option>@for(item of modelEntries();track item[0]){<option [value]="item[0]">{{item[1].name}}</option>}</select></label>
 }
 <label class="check"><input type="checkbox" name="enabled" [(ngModel)]="connection.enabled">{{t('enabled')}}</label>
 <label class="check"><input type="checkbox" name="approved" [(ngModel)]="connection.approved">{{t('approve')}}</label>
 }
 <button type="submit" [disabled]="editor.invalid||busy()">{{busy()?t('busy'):t('save')}}</button>
 </form>
 @if(tab()==='Connections'&&editing){
 <div class="test"><h3>{{t('testHeading')}}</h3><p>{{t('testHint')}}</p>
 <label>{{t('testModel')}}<select [(ngModel)]="testModel"><option value="">{{t('choose')}}</option>@for(item of modelEntries();track item[0]){<option [value]="item[0]">{{item[1].name}}</option>}</select></label>
 <button type="button" [disabled]="!testModel||busy()" (click)="test()">{{t('test')}}</button>
 @if(health();as h){<p role="status">{{h.healthy?t('healthy'):t('unhealthy')}} · {{h.latencyMs}} ms · {{h.checkedAt}} {{h.code||''}} @if(h.fallbackUsed){· {{t('fallbackUsed')}}}</p>}
 </div>}
 } @else {<p>{{t('permission')}}</p>}
 </div></div>}
</section>`,styles:[`
.management{padding:1.5rem;border:1px solid var(--border-color,#ddd);border-radius:12px}nav{display:flex;gap:.5rem;flex-wrap:wrap;margin:1rem 0}button{padding:.6rem .85rem;cursor:pointer;border:1px solid #9ca3af;border-radius:6px;background:var(--surface-color,#fff);color:inherit}button:disabled{cursor:default;opacity:.5}.selected{border-color:#2563eb;background:#dbeafe;color:#172554}small{display:block;font-size:.65rem}.columns{display:grid;grid-template-columns:1fr 1fr;gap:2rem}label{display:flex;flex-direction:column;gap:.3rem;margin:.8rem 0}input,select{font:inherit;padding:.6rem;border:1px solid #9ca3af;border-radius:5px;max-width:100%;background:var(--surface-color,#fff);color:inherit}.check{flex-direction:row;align-items:center}.record{display:flex;flex-direction:column;text-align:start;width:100%;margin:.6rem 0;gap:.25rem}.hint,.record span{font-size:.85rem}.error{color:#b91c1c}.test{margin-top:1.5rem;border-top:1px solid #ddd}@media(max-width:750px){.columns{grid-template-columns:1fr}}
`]})
export class AiManagementComponent implements OnInit {
 readonly i18n=inject(I18nService);t(key:string){return this.i18n.translate('ai.management.'+key);}
 private readonly api=inject(ApiClient);private readonly auth=inject(AuthService);
 readonly menus=['Dashboard','Providers','Models','Connections','Agents','Chat','Usage','Settings'];readonly activeMenus=['Providers','Models','Connections'];
 readonly providerTypes:ProviderType[]=['OPENAI','GEMINI','ANTHROPIC','LOCAL'];readonly transports:Transport[]=['API','CODEX_CLI','GEMINI_CLI','LOCAL','HYBRID'];
 readonly tab=signal('Providers');readonly loading=signal(true);readonly busy=signal(false);readonly error=signal('');readonly notice=signal('');readonly health=signal<Health|null>(null);
 readonly providers=signal<Record<string,Provider>>({});readonly models=signal<Record<string,Model>>({});readonly connections=signal<Record<string,Connection>>({});
 id='';editing=false;testModel='';provider:Provider={name:'',type:'OPENAI',enabled:true};model:Model={name:'',providerId:'',remoteId:'',enabled:true};connection=this.emptyConnection();
 ngOnInit(){this.load();}canManage(){return this.auth.hasPermission('nextai.manage');}
 providerEntries(){return Object.entries(this.providers());}modelEntries(){return Object.entries(this.models());}connectionEntries(){return Object.entries(this.connections());}leafConnections(){return this.connectionEntries().filter(([id,c])=>c.type!=='HYBRID'&&id!==this.id);}
 selectTab(tab:string){this.tab.set(tab);this.reset();}
 emptyConnection():Connection{return {name:'',providerId:'',type:'API',endpoint:'',secretRef:'',enabled:false,approved:false,primaryConnectionId:'',fallbackConnectionId:'',fallbackModelId:''};}
 reset(){this.id='';this.editing=false;this.provider={name:'',type:'OPENAI',enabled:true};this.model={name:'',providerId:'',remoteId:'',enabled:true};this.connection=this.emptyConnection();this.health.set(null);this.testModel='';this.error.set('');this.notice.set('');}
 editProvider(id:string,p:Provider){this.reset();this.id=id;this.editing=true;this.provider={...p};}editModel(id:string,m:Model){this.reset();this.id=id;this.editing=true;this.model={...m};}editConnection(id:string,c:Connection){this.reset();this.id=id;this.editing=true;this.connection={...c};}
 setEndpoint(){const p=this.providers()[this.connection.providerId];this.connection.endpoint=p?({OPENAI:'https://api.openai.com/v1/chat/completions',GEMINI:'https://generativelanguage.googleapis.com/v1beta',ANTHROPIC:'https://api.anthropic.com/v1/messages',LOCAL:'http://127.0.0.1:11434/api/chat'}[p.type]):'';}
 private load(){this.loading.set(true);forkJoin({providers:this.api.get<Record<string,Provider>>('nextai/registry/providers'),models:this.api.get<Record<string,Model>>('nextai/models'),connections:this.api.get<Record<string,Connection>>('nextai/connections')}).subscribe({next:r=>{this.providers.set(r.providers);this.models.set(r.models);this.connections.set(r.connections);this.loading.set(false);},error:()=>{this.error.set(this.t('loadError'));this.loading.set(false);}});}
 save(){if(!this.canManage()||this.busy())return;this.busy.set(true);this.error.set('');const path=this.tab()==='Providers'?'registry/providers':this.tab().toLowerCase();const value=this.tab()==='Providers'?this.provider:this.tab()==='Models'?this.model:this.connection;
 this.api.put('nextai/'+path+'/'+encodeURIComponent(this.id),value).subscribe({next:()=>{this.busy.set(false);this.editing=true;this.notice.set(this.t('saved'));this.load();},error:()=>{this.busy.set(false);this.error.set(this.t('saveError'));}});}
 test(){if(!this.canManage()||this.busy())return;this.busy.set(true);this.health.set(null);this.api.post<Health>('nextai/connections/'+encodeURIComponent(this.id)+'/test',{modelId:this.testModel}).subscribe({next:h=>{this.health.set(h);this.busy.set(false);},error:()=>{this.busy.set(false);this.error.set(this.t('testError'));}});}
}
