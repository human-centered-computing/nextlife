import { TestBed } from '@angular/core/testing';
import { afterEach,describe,it,expect,vi } from 'vitest';
import { of } from 'rxjs';
import { VoiceAIComponent } from './voice-ai.component';
import { NextAIService } from './nextai.service';
describe('Human-reviewed AI draft',()=>{
 afterEach(()=>TestBed.resetTestingModule());
 it('does not send data when provider is unconfigured',()=>{const api={policy:()=>of({mode:'ASSIST',providerConfigured:false,requiresHumanReview:true,automaticActionsEnabled:false}),suggest:vi.fn()};TestBed.configureTestingModule({imports:[VoiceAIComponent],providers:[{provide:NextAIService,useValue:api}]});const fixture=TestBed.createComponent(VoiceAIComponent);fixture.componentRef.setInput('text','Synthetic feedback requiring a reply.');fixture.detectChanges();fixture.componentInstance.generate();expect(api.suggest).not.toHaveBeenCalled();expect(fixture.nativeElement.querySelector('button').disabled).toBe(true);});
 it('never emits a generated draft until the human chooses it and clears it when context changes',()=>{const api={policy:()=>of({mode:'ASSIST',providerConfigured:true,requiresHumanReview:true,automaticActionsEnabled:false}),suggest:vi.fn(()=>of({draft:'Synthetic proposed reply.',requiresHumanReview:true,verified:false,executedActions:[]}))};TestBed.configureTestingModule({imports:[VoiceAIComponent],providers:[{provide:NextAIService,useValue:api}]});const fixture=TestBed.createComponent(VoiceAIComponent);fixture.componentRef.setInput('text','Synthetic case requiring assistance.');fixture.detectChanges();const page=fixture.componentInstance;const emit=vi.spyOn(page.draft,'emit');page.generate();expect(emit).not.toHaveBeenCalled();page.use();expect(emit).toHaveBeenCalledWith('Synthetic proposed reply.');fixture.componentRef.setInput('text','Another unrelated feedback context.');expect(page.suggestion()).toBe('');});
});
