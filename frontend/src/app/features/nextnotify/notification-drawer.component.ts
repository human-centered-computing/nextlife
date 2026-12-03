import { LayoutStateService } from '../../core/layout/layout-state.service';
import { AfterViewInit, Component, ElementRef, HostListener, inject, viewChild } from '@angular/core';
import { DatePipe } from '@angular/common';
import { NextNotifyService } from './nextnotify.service';
import { I18nService } from '../../core/i18n/i18n.service';
import { NOTIFY_TEXT } from './notify-text';
@Component({selector:'nl-notification-drawer',standalone:true,imports:[DatePipe],template:`
  <section #panel tabindex="-1" [attr.dir]="i18n.language()==='ar'?'rtl':'ltr'" aria-live="polite">
    <button type="button" (click)="close()">{{t().close}}</button>
    @if(notify.failed()){<p role="alert">{{ t().error }}</p><button type="button" (click)="notify.refresh()">{{t().retry}}</button>}
    @else if(notify.loading() && notify.unread()===null){<p>{{t().loading}}</p>}
    @else {
      <p>{{t().unread}}: {{notify.unread()}}</p>
      <ul>@for(n of notify.recent();track n.id){<li>
        <small>{{n.source}} · {{t()[n.priority]}}</small>
        @if(notify.link(n);as url){<a [href]="url">{{n.title}}</a>}@else{<strong>{{n.title}}</strong><p>{{t().unavailable}}</p>}
        <p>{{n.preview}}</p><time>{{n.created_at|date:'short'}}</time>
      </li>}@empty{<li>{{t().empty}}</li>}</ul>
    }
    <a [href]="notify.centerUrl()">{{t().viewAll}} →</a>
  </section>`,styles:[`section{padding:16px;color:var(--nl-text)}ul{list-style:none;padding:0;display:grid;gap:12px}li{padding:12px;border:1px solid var(--nl-border);border-radius:8px;display:grid;gap:6px}a{color:var(--nl-primary);font-weight:700}p{margin:0}small,time{color:var(--nl-muted)}button:focus-visible,a:focus-visible{outline:2px solid var(--nl-primary);outline-offset:3px}`]})
export class NotificationDrawerComponent implements AfterViewInit {
 readonly layout=inject(LayoutStateService);readonly panel=viewChild<ElementRef<HTMLElement>>('panel');
 ngAfterViewInit(){this.panel()?.nativeElement.focus();}
 @HostListener('keydown.escape') close(){if(this.layout.rightPanelMode()==='notifications')this.layout.openRightPanel('notifications');document.querySelector<HTMLButtonElement>('.notification-action')?.focus();}
 readonly notify=inject(NextNotifyService);readonly i18n=inject(I18nService);t(){return NOTIFY_TEXT[this.i18n.language()];}}
