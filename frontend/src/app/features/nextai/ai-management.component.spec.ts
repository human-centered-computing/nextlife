import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AiManagementComponent } from './ai-management.component';
import { ApiClient } from '../../core/http/api-client.service';
import { AuthService } from '../../core/auth/auth.service';
import { I18nService } from '../../core/i18n/i18n.service';

describe('NextAI management',()=>{
 const api={get:vi.fn(),put:vi.fn(),post:vi.fn()};const auth={hasPermission:vi.fn()};
 beforeEach(()=>{vi.clearAllMocks();api.get.mockReturnValue(of({}));auth.hasPermission.mockReturnValue(true);TestBed.configureTestingModule({imports:[AiManagementComponent],providers:[{provide:ApiClient,useValue:api},{provide:AuthService,useValue:auth},{provide:I18nService,useValue:{translate:(k:string)=>k}}]});});
 it('loads all three registries and disables planned menus',()=>{const fixture=TestBed.createComponent(AiManagementComponent);fixture.detectChanges();expect(api.get).toHaveBeenCalledTimes(3);expect(fixture.componentInstance.loading()).toBe(false);const disabled=Array.from(fixture.nativeElement.querySelectorAll('nav button:disabled')) as HTMLButtonElement[];expect(disabled).toHaveLength(5);});
 it('cannot mutate or test without management permission',()=>{auth.hasPermission.mockReturnValue(false);const fixture=TestBed.createComponent(AiManagementComponent);fixture.detectChanges();fixture.componentInstance.save();fixture.componentInstance.test();expect(api.put).not.toHaveBeenCalled();expect(api.post).not.toHaveBeenCalled();expect(fixture.nativeElement.querySelector('form')).toBeNull();});
 it('saves connection references and handles unhealthy results',()=>{const c=TestBed.createComponent(AiManagementComponent).componentInstance;c.selectTab('Connections');c.id='primary';c.connection={...c.connection,name:'Primary',providerId:'openai',secretRef:'NEXTAI_SECRET_OPENAI'};api.put.mockReturnValue(of({}));c.save();expect(api.put).toHaveBeenCalledWith('nextai/connections/primary',expect.objectContaining({secretRef:'NEXTAI_SECRET_OPENAI',approved:false,enabled:false}));api.post.mockReturnValue(of({healthy:false,code:'connection_unavailable',latencyMs:3,checkedAt:'synthetic'}));c.testModel='model';c.test();expect(c.health()?.healthy).toBe(false);expect(c.busy()).toBe(false);});
 it('shows load failures',()=>{api.get.mockReturnValue(throwError(()=>new Error('unavailable')));const fixture=TestBed.createComponent(AiManagementComponent);fixture.detectChanges();expect(fixture.nativeElement.querySelector('[role=alert]')).not.toBeNull();});
});
