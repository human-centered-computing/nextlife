import { Injectable, inject } from '@angular/core';
import { HttpContext } from '@angular/common/http';
import { ApiClient } from '../../core/http/api-client.service';
import { SKIP_GLOBAL_ERROR_TOAST } from '../../core/http/api-error.interceptor';
export interface Institution { id:string;key:string;name:string;domain:string;website:string|null;active:boolean;version:number; }
export interface OrgUnit { id:string;institutionId:string;name:string;parentId:string|null;category:string;kind:string;selectable:boolean;sourceUrl:string|null;active:boolean;version:number; }
export type InstitutionDraft=Pick<Institution,'key'|'name'|'domain'|'website'>;
export type UnitDraft=Pick<OrgUnit,'name'|'parentId'|'category'|'kind'|'selectable'|'sourceUrl'>;
@Injectable({providedIn:'root'})
export class NextOrgService {
 private readonly api=inject(ApiClient);
 private options(version?:number) {return {context:new HttpContext().set(SKIP_GLOBAL_ERROR_TOAST,true),params:{version}};}
 private path(institution:string,id?:string) {return 'nextorg/institutions/'+encodeURIComponent(institution)+(id?'/units/'+encodeURIComponent(id):'');}
 institutions() {return this.api.get<Institution[]>('nextorg/institutions',this.options());}
 units(institution:string) {return this.api.get<OrgUnit[]>(this.path(institution)+'/units',this.options());}
 saveInstitution(id:string,draft:InstitutionDraft,version?:number) {return version===undefined?this.api.post<Institution>(this.path(id),draft,this.options()):this.api.put<Institution>(this.path(id),draft,this.options(version));}
 saveUnit(institution:string,draft:UnitDraft,unit?:OrgUnit) {return unit?this.api.put<OrgUnit>(this.path(institution,unit.id),draft,this.options(unit.version)):this.api.post<OrgUnit>(this.path(institution)+'/units',draft,this.options());}
 state(institution:Institution,unit?:OrgUnit) {const target=unit??institution;return this.api.post(this.path(institution.id,unit?.id)+(target.active?'/deactivate':'/activate'),{version:target.version},this.options());}
 delete(institution:Institution,unit?:OrgUnit) {return this.api.delete(this.path(institution.id,unit?.id),this.options((unit??institution).version));}
}
