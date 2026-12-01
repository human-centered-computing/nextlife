import { Component,inject,signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { I18nService } from '../../core/i18n/i18n.service';
import { Membership,RepresentativesService } from './representatives.service';
import { Beneficiary } from '../nextvoicecenter/nextvoicecenter.service';
import { NextVoiceService,RoutingUnit } from '../nextvoice/nextvoice.service';
import { unitMatches,routingPath } from '../nextvoice/unit-search';
@Component({selector:'app-representative-manager',standalone:true,imports:[FormsModule],template:`
<section class="panel"><h2>{{t('manage')}}</h2><p>{{t('manageHelp')}}</p>@if(error()){<p role="alert">{{t('error')}}</p>}<fieldset [disabled]="pending()"><label>{{t('unitSearch')}}<input [(ngModel)]="query" type="search"></label><label>{{t('unit')}}<select [(ngModel)]="unitId" (ngModelChange)="load()"><option value="">{{t('chooseUnit')}}</option>@for(unit of targets();track unit.id){<option [value]="unit.id">{{path(unit)}}</option>}</select></label>
@if(unitId){<label>{{t('personSearch')}}<input [(ngModel)]="personQuery" maxlength="100" (ngModelChange)="personId='';people.set([])"></label><button type="button" (click)="search()" [disabled]="personQuery.trim().length<2||pending()">{{t('search')}}</button><label>{{t('person')}}<select [(ngModel)]="personId"><option value="">{{t('choosePerson')}}</option>@for(person of people();track person.id){<option [value]="person.id">{{person.displayName}} · {{person.username}}</option>}</select></label><button type="button" (click)="add()" [disabled]="!personId||pending()">{{t('add')}}</button>
<ul>@for(row of members();track row.id){<li>{{row.displayName}} · {{row.active?t('active'):t('inactive')}} <button type="button" (click)="state(row)">{{row.active?t('deactivate'):t('activate')}}</button></li>}@empty{<li>{{t('noRepresentatives')}}</li>}</ul>}</fieldset></section>`,styles:[`.panel{padding:1.2rem;border:1px solid #d7dfec;border-radius:12px;margin-block:1rem}fieldset{border:0;display:grid;gap:.7rem}label{display:grid;gap:.3rem}input,select,button{padding:.65rem;border:1px solid #ccd5e2;border-radius:7px}li{margin-block:.5rem}`]})
export class RepresentativeManagerComponent {
 readonly i18n=inject(I18nService);private readonly api=inject(RepresentativesService);private readonly voice=inject(NextVoiceService);
 readonly units=signal<RoutingUnit[]>([]);readonly members=signal<Membership[]>([]);readonly people=signal<Beneficiary[]>([]);readonly pending=signal(false);readonly error=signal(false);
 query='';unitId='';personQuery='';personId='';private sequence=0;
 constructor(){this.voice.units().subscribe({next:r=>this.units.set(r.units),error:()=>this.error.set(true)});}
 t(key:string){return this.i18n.translate('rep.'+key);}path(unit:RoutingUnit){return routingPath(unit,this.units());}
 targets(){return this.units().filter(u=>u.active&&u.selectable&&['UNIT','PROGRAM'].includes(u.kind)&&(u.id===this.unitId||unitMatches(this.path(u),this.query)));}
 load(){const seq=++this.sequence;this.members.set([]);this.error.set(false);if(!this.unitId)return;this.api.managed(this.unitId).subscribe({next:r=>{if(seq===this.sequence)this.members.set(r);},error:()=>{if(seq===this.sequence)this.error.set(true);}});}
 search(){if(this.pending()||this.personQuery.trim().length<2)return;const query=this.personQuery.trim();this.pending.set(true);this.error.set(false);this.api.people(query).pipe(finalize(()=>this.pending.set(false))).subscribe({next:r=>{if(query===this.personQuery.trim())this.people.set(r);},error:()=>this.error.set(true)});}
 add(){if(this.pending()||!this.unitId||!this.personId)return;this.pending.set(true);this.error.set(false);this.api.add(this.unitId,this.personId).pipe(finalize(()=>this.pending.set(false))).subscribe({next:()=>{this.personId='';this.load();},error:()=>this.error.set(true)});}
 state(row:Membership){if(this.pending())return;this.pending.set(true);this.error.set(false);this.api.state(row).pipe(finalize(()=>this.pending.set(false))).subscribe({next:()=>this.load(),error:()=>{this.load();this.error.set(true);}});}
}
