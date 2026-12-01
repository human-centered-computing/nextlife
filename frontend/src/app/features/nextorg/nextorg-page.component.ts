import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../core/auth/auth.service';
import { I18nService } from '../../core/i18n/i18n.service';
import { Institution, OrgUnit, NextOrgService } from './nextorg.service';

@Component({selector:'app-nextorg-page',standalone:true,imports:[FormsModule],templateUrl:'./nextorg-page.component.html',styleUrl:'./nextorg-page.component.css'})
export class NextOrgPageComponent {
 readonly auth=inject(AuthService);readonly i18n=inject(I18nService);private readonly api=inject(NextOrgService);
 readonly institutions=signal<Institution[]>([]);readonly institution=signal<Institution|null>(null);
 readonly units=signal<OrgUnit[]>([]);readonly selected=signal<OrgUnit|null>(null);
 readonly busy=signal(false);readonly error=signal('');readonly notice=signal('');
 query='';showInactive=true;editor:'institution'|'unit'|null=null;editing=false;confirming:'institution'|'unit'|null=null;confirmation='';
 draft={name:'',key:'',domain:'',website:'',parentId:'',category:'ACADEMIC',kind:'UNIT',selectable:true,sourceUrl:''};
 parentChoices(){return this.units().filter(u=>!this.editing||u.id!==this.selected()?.id);}
 readonly ready=this.load();
 t(key:string){return this.i18n.translate('org.'+key);}
 can(operation:string){return this.auth.hasPermission('nextorg.'+operation);}
 async load(preferred=this.institution()?.id) {
  this.busy.set(true);this.error.set('');
  try {const rows=await firstValueFrom(this.api.institutions());this.institutions.set(rows);const institution=rows.find(r=>r.id===preferred)??rows[0]??null;this.institution.set(institution);this.units.set(institution?await firstValueFrom(this.api.units(institution.id)):[]);this.selected.set(this.units().find(r=>r.id===this.selected()?.id)??null);}
  catch(error){this.fail(error);this.units.set([]);this.selected.set(null);}
  finally{this.busy.set(false);}
 }
 async chooseInstitution(id:string){this.cancel();this.selected.set(null);await this.load(id);}
 choose(unit:OrgUnit){this.cancel();this.selected.set(unit);}
 rows():{unit:OrgUnit;depth:number;path:string}[] {
  const byParent=new Map<string|null,OrgUnit[]>();
  for(const unit of this.units()){const siblings=byParent.get(unit.parentId)??[];siblings.push(unit);byParent.set(unit.parentId,siblings);}
  const result:{unit:OrgUnit;depth:number;path:string}[]=[];const seen=new Set<string>();
  const walk=(parent:string|null,depth:number,path:string)=>{for(const unit of byParent.get(parent)??[]){if(seen.has(unit.id))continue;seen.add(unit.id);const full=path?path+' / '+unit.name:unit.name;if((this.showInactive||unit.active)&&(!this.query||full.toLocaleLowerCase().includes(this.query.toLocaleLowerCase())))result.push({unit,depth,path:full});walk(unit.id,depth+1,full);}};
  walk(null,0,'');return result;
 }
 open(type:'institution'|'unit',editing=false){
  if(!this.can(editing?'update':'create'))return;
  this.cancel();this.editor=type;this.editing=editing;
  const source=type==='institution'?this.institution():this.selected();
  this.draft={name:editing?source?.name??'':'',key:type==='institution'&&editing?this.institution()?.key??'':'',domain:type==='institution'&&editing?this.institution()?.domain??'':'',website:type==='institution'&&editing?this.institution()?.website??'':'',parentId:type==='unit'?(editing?this.selected()?.parentId??'':this.selected()?.id??''):'',category:type==='unit'?this.selected()?.category??'ACADEMIC':'ACADEMIC',kind:editing&&type==='unit'?this.selected()?.kind??'UNIT':'UNIT',selectable:editing&&type==='unit'?this.selected()?.selectable??true:true,sourceUrl:editing&&type==='unit'?this.selected()?.sourceUrl??'':''};
 }
 cancel(){this.editor=null;this.confirming=null;this.confirmation='';this.error.set('');}
 async save(){
  if(!this.editor||this.busy()||!this.can(this.editing?'update':'create'))return;
  const mode=this.editor,editing=this.editing,owner=this.institution(),unit=this.selected();
  this.busy.set(true);this.error.set('');
  try {
   if(mode==='institution') {const record=await firstValueFrom(this.api.saveInstitution(editing&&owner?owner.id:crypto.randomUUID(),{name:this.draft.name.trim(),key:this.draft.key.trim(),domain:this.draft.domain.trim(),website:this.draft.website.trim()||null},editing?owner?.version:undefined));this.institution.set(record);}
   else {if(!owner)throw new Error('Missing institution');const record=await firstValueFrom(this.api.saveUnit(owner.id,{name:this.draft.name.trim(),parentId:this.draft.parentId||null,category:this.draft.category,kind:this.draft.kind,selectable:this.draft.kind!=='CATEGORY'&&this.draft.selectable,sourceUrl:this.draft.sourceUrl.trim()||null},editing&&unit?unit:undefined));this.selected.set(record);}
   this.editor=null;this.notice.set(this.t('saved'));await this.load();
  }catch(error){this.fail(error);}finally{this.busy.set(false);}
 }
 async state(unit?:OrgUnit){
  const institution=this.institution();if(!institution||this.busy()||!this.can('deactivate'))return;
  this.busy.set(true);this.error.set('');
  try{await firstValueFrom(this.api.state(institution,unit));this.cancel();this.notice.set(this.t('saved'));await this.load();}catch(error){this.fail(error);}finally{this.busy.set(false);}
 }
 confirm(type:'institution'|'unit') {if(!this.can('delete'))return;this.cancel();this.confirming=type;}
 deletionName(){return this.confirming==='unit'?this.selected()?.name:this.institution()?.name;}
 async remove(){
  const institution=this.institution();if(!institution||!this.confirming||this.confirmation!==this.deletionName()||this.busy()||!this.can('delete'))return;
  const unit=this.confirming==='unit'?this.selected()??undefined:undefined;if((unit??institution).active)return;
  this.busy.set(true);this.error.set('');
  try{await firstValueFrom(this.api.delete(institution,unit));this.cancel();this.selected.set(null);this.notice.set(this.t('deleted'));await this.load();}catch(error){this.fail(error);}finally{this.busy.set(false);}
 }
 private fail(error:unknown){this.error.set(this.t(error instanceof HttpErrorResponse?(error.status===403?'forbidden':error.status===409?'conflict':'error'):'error'));}
}
