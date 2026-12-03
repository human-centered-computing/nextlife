import { Injectable, DestroyRef, computed, effect, inject, signal, untracked } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { ApiClient } from '../../core/http/api-client.service';
import { AuthService } from '../../core/auth/auth.service';
import { APP_CONFIG } from '../../core/config/app-config';
export interface Notice { id:string;source:string;target:string;title:string;preview:string;category:string;priority:'routine'|'action'|'critical';created_at:string;read_at:string|null;dismissed_at:string|null;href:string|null; }
export interface Inbox {items:Notice[];total:number;page:number;size:number;unread:number;}
export interface NotifyPreferences {language:string;inApp:boolean;modules:Record<string,string>;categories:Record<string,string>;}
@Injectable({providedIn:'root'})
export class NextNotifyService {
  private readonly api=inject(ApiClient);
  private readonly auth=inject(AuthService);
  private readonly config=inject(APP_CONFIG);
  readonly unread=signal<number|null>(null);
  readonly recent=signal<Notice[]>([]);
  readonly loading=signal(false);
  readonly failed=signal(false);
  readonly revision=signal(0);
  private generation=0;
  constructor(){
    const timer=setInterval(()=>void this.refresh(),15000);
    const focus=()=>void this.refresh();window.addEventListener('focus',focus);
    const identity=computed(()=>this.auth.user()?.id??null);
    effect(()=>{identity();untracked(()=>{this.generation++;this.unread.set(null);this.recent.set([]);void this.refresh();});});
    inject(DestroyRef).onDestroy(()=>{clearInterval(timer);window.removeEventListener('focus',focus);});
  }
  async refresh(){
    const generation=this.generation;
    if(!this.auth.isAuthenticated())return;
    this.loading.set(true);
    try{const r=await this.inbox({status:'unread',size:10});if(generation!==this.generation)return;
      this.unread.set(r.unread);this.recent.set(r.items);this.failed.set(false);this.revision.update(v=>v+1);
    }catch{if(generation===this.generation){this.failed.set(true);this.unread.set(null);}}
    finally{if(generation===this.generation)this.loading.set(false);}
  }
  inbox(params:Record<string,string|number|undefined>={}){return firstValueFrom(this.api.get<Inbox>('nextnotify/inbox',{params}));}
  preferences(){return firstValueFrom(this.api.get<NotifyPreferences>('nextnotify/preferences'));}
  save(p:NotifyPreferences){return firstValueFrom(this.api.put<NotifyPreferences>('nextnotify/preferences',p));}
  async acknowledge(id:string,receipt:string){await firstValueFrom(this.api.post(`nextnotify/notifications/${encodeURIComponent(id)}/read`,{receipt}));await this.refresh();}
  async dismiss(id:string){await firstValueFrom(this.api.post(`nextnotify/notifications/${encodeURIComponent(id)}/dismiss`,{}));await this.refresh();}
  link(n:Notice){
    if(!n.href || !/^\/nextsupport\?ticket=[A-Za-z0-9_.%:@-]+&notification=[a-f0-9-]{36}$/.test(n.href))return null;
    return new URL(n.href,this.config.portalHomeUrl||window.location.origin).href;
  }
  centerUrl(){return new URL('/nextnotify',this.config.portalHomeUrl||window.location.origin).href;}
}
