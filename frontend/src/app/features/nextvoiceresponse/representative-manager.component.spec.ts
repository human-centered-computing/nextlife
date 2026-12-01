import { TestBed } from '@angular/core/testing';
import { describe,it,expect,vi,afterEach } from 'vitest';
import { of } from 'rxjs';
import { RepresentativeManagerComponent } from './representative-manager.component';
import { RepresentativesService } from './representatives.service';
import { NextVoiceService } from '../nextvoice/nextvoice.service';
describe('Center representative management',()=>{
 afterEach(()=>TestBed.resetTestingModule());
 it('requires explicit registered person selection and uses membership revision for deactivation',()=>{
  const api={managed:vi.fn(()=>of([])),people:vi.fn(()=>of([{id:'person',username:'synthetic',displayName:'Synthetic person'}])),add:vi.fn(()=>of({})),state:vi.fn(()=>of({}))};
  TestBed.configureTestingModule({imports:[RepresentativeManagerComponent],providers:[{provide:RepresentativesService,useValue:api},{provide:NextVoiceService,useValue:{units:()=>of({units:[]})}}]});const fixture=TestBed.createComponent(RepresentativeManagerComponent);fixture.detectChanges();const page=fixture.componentInstance;page.unitId='unit';page.personQuery='syn';page.search();page.add();expect(api.add).not.toHaveBeenCalled();page.personId='person';page.add();expect(api.add).toHaveBeenCalledWith('unit','person');const row={id:'membership',unitId:'unit',unitName:'Unit',unitKind:'UNIT',userId:'person',displayName:'Synthetic',active:true,version:3};page.state(row);expect(api.state).toHaveBeenCalledWith(row);
 });
});
