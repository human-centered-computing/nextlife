import { Component, computed, inject } from '@angular/core';
import { I18nService } from '../../core/i18n/i18n.service';
import { TranslatePipe } from '../../core/i18n/translate.pipe';

interface PlatformValue {
  icon: string;
  title: string;
  description: string;
}

interface PlatformService {
  code: string;
  name: string;
  description: string;
}

interface DeveloperBenefit {
  icon: string;
  title: string;
  description: string;
}

interface DeveloperTool {
  name: string;
  description: string;
}

@Component({
  selector: 'nl-platform-overview',
  standalone: true,
  imports: [TranslatePipe],
  template: `

    <section id="platform-overview" class="landing-section platform-overview" aria-labelledby="platform-overview-title">
      <span class="section-kicker">{{ 'landing.integratedPlatform' | translate }}</span>
      <h2 id="platform-overview-title">{{ 'landing.heroTitle' | translate }}</h2>
      <p class="platform-slogan">{{ 'landing.heroSlogan' | translate }}</p>
      <p class="intro-copy">{{ 'landing.heroDescription' | translate }}</p>
      <p class="platform-description">{{ 'landing.whatIsText' | translate }}</p>
      <p class="availability-note">{{ availabilityNote() }}</p>
      <nav class="platform-links" [attr.aria-label]="'landing.platform' | translate">
        <a href="#service-details">{{ 'landing.services' | translate }} <span aria-hidden="true">↓</span></a>
        <a href="#developer">{{ 'developer.nav' | translate }} <span aria-hidden="true">↓</span></a>
        <a href="#security">{{ 'landing.security' | translate }} <span aria-hidden="true">↓</span></a>
      </nav>
    </section>
        <section class="landing-section values-section" aria-labelledby="values-title">
          <div class="section-heading centered">
            <span class="section-kicker">{{ 'landing.commonStandard' | translate }}</span>
            <h2 id="values-title">{{ 'landing.valuesTitle' | translate }}</h2>
          </div>
          <div class="values-grid">
            @for (value of values(); track value.title) {
              <article class="value-card">
                <span class="card-icon">{{ value.icon }}</span>
                <h3>{{ value.title }}</h3>
                <p>{{ value.description }}</p>
              </article>
            }
          </div>
        </section>

        <section id="service-details" class="services-section" aria-labelledby="services-title">
          <div class="landing-section">
            <div class="services-heading">
              <div class="section-heading">
                <span class="section-kicker light">{{ 'landing.platformEcosystem' | translate }}</span>
                <h2 id="services-title">{{ 'landing.connectedServices' | translate }}</h2>
              </div>
              <p>{{ 'landing.servicesText' | translate }}</p>
            </div>

            <div class="services-grid">
              @for (service of services(); track service.name) {
                <article class="service-card">
                  <span class="service-code">{{ service.code }}</span>
                  <div>
                    <h3>{{ service.name }}</h3>
                    <p>{{ service.description }}</p>
                  </div>
                </article>
              }
            </div>
          </div>
        </section>

        <section id="developer" class="developer-section" aria-labelledby="developer-title">
          <div class="landing-section">
            <div class="developer-intro">
              <div>
                <span class="section-kicker">{{ 'developer.kicker' | translate }}</span>
                <h2 id="developer-title">{{ 'developer.title' | translate }}</h2>
                <p class="developer-lead">{{ 'developer.lead' | translate }}</p>
              </div>
              <aside class="developer-manifesto">
                <span>NextDeveloper</span>
                <h3>{{ 'developer.futureTitle' | translate }}</h3>
                <p>{{ 'developer.futureText' | translate }}</p>
                <div class="developer-tags" aria-label="Developer platform standards">
                  <span>Platform Engineering</span>
                  <span>DevSecOps</span>
                  <span>Observability</span>
                  <span>AI Assisted</span>
                </div>
              </aside>
            </div>

            <div class="developer-heading">
              <span>{{ 'developer.benefitsKicker' | translate }}</span>
              <h3>{{ 'developer.benefitsTitle' | translate }}</h3>
            </div>

            <div class="developer-benefits">
              @for (benefit of developerBenefits(); track benefit.title) {
                <article class="developer-benefit-card">
                  <span class="developer-benefit-icon">{{ benefit.icon }}</span>
                  <div>
                    <h4>{{ benefit.title }}</h4>
                    <p>{{ benefit.description }}</p>
                  </div>
                </article>
              }
            </div>

            <div class="developer-experience">
              <div class="developer-experience-copy">
                <span class="section-kicker light">{{ 'developer.experienceKicker' | translate }}</span>
                <h3>{{ 'developer.experienceTitle' | translate }}</h3>
                <p>{{ 'developer.experienceText' | translate }}</p>
              </div>
              <div class="developer-tool-grid">
                @for (tool of developerTools(); track tool.name) {
                  <article>
                    <strong>{{ tool.name }}</strong>
                    <span>{{ tool.description }}</span>
                  </article>
                }
              </div>
            </div>

            <div class="developer-slogan">
              <span>{{ 'developer.sloganLabel' | translate }}</span>
              <strong>{{ 'developer.slogan' | translate }}</strong>
            </div>
          </div>
        </section>

        <section id="security" class="landing-section security-section" aria-labelledby="security-title">
          <div class="security-panel">
            <div class="security-visual" aria-hidden="true">
              <div class="shield">
                <span class="shield-lock"></span>
              </div>
              <span class="security-ring ring-one"></span>
              <span class="security-ring ring-two"></span>
            </div>
            <div class="security-copy">
              <span class="section-kicker">{{ 'landing.securityStandard' | translate }}</span>
              <h2 id="security-title">{{ 'landing.securityTitle' | translate }}</h2>
              <p>{{ 'landing.securityText' | translate }}</p>
              <ul>
                @for (item of securityItems(); track item) {
                  <li><span>✓</span>{{ item }}</li>
                }
              </ul>
            </div>
          </div>
        </section>

  `,
  styleUrl: './platform-overview.component.scss'
})
export class PlatformOverviewComponent {
  private readonly i18n = inject(I18nService);
  readonly availabilityNote = computed(() => ({
    tr: 'Aşağıdaki açıklamalar NextLife’ın servis ve mimari kapsamını anlatır. Kurumunuzda etkin olan uygulamalar, entegrasyonlar ve güvenlik özellikleri kurulumunuza ve erişim yetkinize göre değişir.',
    de: 'Die folgenden Beschreibungen erläutern den Funktionsumfang und die Architektur von NextLife. Verfügbare Anwendungen, Integrationen und Sicherheitsfunktionen hängen von der Installation und Ihren Zugriffsrechten ab.',
    en: 'The descriptions below explain NextLife’s service and architectural scope. Applications, integrations and security features enabled at your institution depend on your deployment and access permissions.',
    ar: 'توضح الأوصاف التالية نطاق خدمات NextLife وبنيتها. تعتمد التطبيقات والتكاملات وميزات الأمان المفعلة في مؤسستك على الإعداد وصلاحيات الوصول.'
  })[this.i18n.language()]);

  readonly values = computed<PlatformValue[]>(() => {
    this.i18n.language();
    return [
      { icon: 'ID', title: this.i18n.translate('value.identity.title'), description: this.i18n.translate('value.identity.description') },
      { icon: 'RL', title: this.i18n.translate('value.authority.title'), description: this.i18n.translate('value.authority.description') },
      { icon: 'LG', title: this.i18n.translate('value.traceability.title'), description: this.i18n.translate('value.traceability.description') },
      { icon: 'NX', title: this.i18n.translate('value.services.title'), description: this.i18n.translate('value.services.description') }
    ];
  });

  readonly services = computed<PlatformService[]>(() => {
    this.i18n.language();
    return [
      { code: 'ID', name: 'NextID', description: this.i18n.translate('service.nextid') },
      { code: 'RL', name: 'NextRole', description: this.i18n.translate('service.nextrole') },
      { code: 'LG', name: 'NextLog', description: this.i18n.translate('service.nextlog') },
      { code: 'FL', name: 'NextFlow', description: this.i18n.translate('service.nextflow') },
      { code: 'AP', name: 'NextApproval', description: this.i18n.translate('service.nextapproval') },
      { code: 'FM', name: 'NextForm', description: this.i18n.translate('service.nextform') },
      { code: 'CL', name: 'NextCollect', description: this.i18n.translate('service.nextcollect') },
      { code: 'DT', name: 'NextData', description: this.i18n.translate('service.nextdata') },
      { code: 'DC', name: 'NextDocs', description: this.i18n.translate('service.nextdocs') },
      { code: 'SR', name: 'NextSearch', description: this.i18n.translate('service.nextsearch') },
      { code: 'VW', name: 'NextView', description: this.i18n.translate('service.nextview') },
      { code: 'TS', name: 'NextTask', description: this.i18n.translate('service.nexttask') },
      { code: 'VC', name: 'NextVoice', description: this.i18n.translate('service.nextvoice') },
      { code: 'VT', name: 'NextVote', description: this.i18n.translate('service.nextvote') },
      { code: 'MS', name: 'NextMessage', description: this.i18n.translate('service.nextmessage') },
      { code: 'AI', name: 'NextAI', description: this.i18n.translate('service.nextai') },
      { code: 'DV', name: 'NextDeveloper', description: this.i18n.translate('service.nextdeveloper') },
      { code: 'TN', name: 'NextTenant', description: this.i18n.translate('service.nexttenant') },
      { code: 'GW', name: 'NextGateway', description: this.i18n.translate('service.nextgateway') },
      { code: 'EV', name: 'NextEventBus', description: this.i18n.translate('service.nexteventbus') },
      { code: 'CF', name: 'NextConfig', description: this.i18n.translate('service.nextconfig') }
    ];
  });

  readonly securityItems = computed(() => {
    this.i18n.language();
    return ['security.sso', 'security.rbac', 'security.mfa', 'security.logging', 'security.audit', 'security.standard']
      .map((key) => this.i18n.translate(key));
  });

  readonly developerBenefits = computed<DeveloperBenefit[]>(() => {
    this.i18n.language();
    return [
      { icon: 'STD', title: this.i18n.translate('developer.benefit.standard.title'), description: this.i18n.translate('developer.benefit.standard.text') },
      { icon: 'ID', title: this.i18n.translate('developer.benefit.identity.title'), description: this.i18n.translate('developer.benefit.identity.text') },
      { icon: 'LOG', title: this.i18n.translate('developer.benefit.errors.title'), description: this.i18n.translate('developer.benefit.errors.text') },
      { icon: 'FLW', title: this.i18n.translate('developer.benefit.flow.title'), description: this.i18n.translate('developer.benefit.flow.text') },
      { icon: 'DAT', title: this.i18n.translate('developer.benefit.data.title'), description: this.i18n.translate('developer.benefit.data.text') },
      { icon: 'MSG', title: this.i18n.translate('developer.benefit.message.title'), description: this.i18n.translate('developer.benefit.message.text') },
      { icon: 'SEC', title: this.i18n.translate('developer.benefit.security.title'), description: this.i18n.translate('developer.benefit.security.text') },
      { icon: 'AI', title: this.i18n.translate('developer.benefit.ai.title'), description: this.i18n.translate('developer.benefit.ai.text') },
      { icon: 'MEM', title: this.i18n.translate('developer.benefit.memory.title'), description: this.i18n.translate('developer.benefit.memory.text') }
    ];
  });

  readonly developerTools = computed<DeveloperTool[]>(() => {
    this.i18n.language();
    return [
      'NextID', 'NextRole', 'NextLog', 'NextFlow', 'NextApproval', 'NextForm',
      'NextCollect', 'NextData', 'NextDocs', 'NextSearch', 'NextView', 'NextTask',
      'NextMessage', 'NextAI'
    ].map((name) => ({
      name,
      description: this.i18n.translate(`developer.tool.${name.toLowerCase()}`)
    }));
  });

}
