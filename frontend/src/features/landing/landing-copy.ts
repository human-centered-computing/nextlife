import { AppLanguage } from '../../core/i18n/i18n.service';

interface LandingCopy {
  nav: string[];
  eyebrow: string;
  title: string;
  accent: string;
  lead: string;
  explore: string;
  principles: string[];
  diagramLabel: string;
  diagram: string[];
  diagramNote: string;
  facts: string[];
  visionKicker: string;
  visionTitle: string;
  vision: string;
  framework: string;
  workspacesTitle: string;
  workspacesLead: string;
  workspaces: string[];
  read: string;
  research: string;
  video: string;
  impactKicker: string;
  impactTitle: string;
  impactLead: string;
  steps: { title: string; text: string }[];
  resultTitle: string;
  result: string;
  impactNote: string;
  catalogKicker: string;
  catalogTitle: string;
  catalogLead: string;
  documentation: string;
  status: string;
  statusText: string;
  coreTitle: string;
  coreText: string;
  coreRead: string;
  access: string;
  ctaTitle: string;
  ctaText: string;
  frameworkLink: string;
  founder: string;
  contributors: string;
}

// Source: human-centered-computing/nextlife-framework README and Core catalog,
// reviewed 2026-10-28. Module documentation does not imply deployed functionality.
export const FRAMEWORK_URL = 'https://github.com/human-centered-computing/nextlife-framework';
export const MODULES = [
  'NextAI', 'NextApproval', 'NextArchive', 'NextAudit', 'NextData', 'NextDeveloper',
  'NextDocs', 'NextFlow', 'NextForm', 'NextID', 'NextIntegration', 'NextKnowledge',
  'NextLog', 'NextMessage', 'NextMonitor', 'NextNotify', 'NextOrg', 'NextPerson',
  'NextProject', 'NextReport', 'NextResult', 'NextRole', 'NextSearch', 'NextStorage',
  'NextTask', 'NextView', 'NextVoice', 'NextVote'
] as const;

const BASE_LANDING_COPY: Record<Exclude<AppLanguage, 'de'>, LandingCopy> = {
  tr: {
    nav: ['Vizyon', 'Çalışma alanları', 'Etki modeli', 'Ekosistem'],
    eyebrow: 'İNSAN MERKEZLİ DİJİTAL DÖNÜŞÜM',
    title: 'Dijital yaşamın', accent: 'merkezinde insan.',
    lead: 'İnsanları, kurumları ve araştırmayı bir araya getiriyoruz. Birlikte düşünmek, sorumlu biçimde geliştirmek ve gerçek yaşamda fayda üretmek için.',
    explore: 'Yaklaşımımızı keşfet',
    principles: ['Katılım', 'Hesap verebilirlik', 'İnsan hakları'],
    diagramLabel: 'FİKİRDEN GERÇEK YAŞAMA',
    diagram: ['Birlikte düşün', 'Katılımla geliştir', 'Sorumlu biçimde uygula', 'İnsana etkisini değerlendir'],
    diagramNote: 'Her adımda insan. Her kararda sorumluluk.',
    facts: ['ortak çalışma alanı', 'modül tanımı', 'paylaşılan mimari'],
    visionKicker: '01 / VİZYON',
    visionTitle: 'Teknolojiyi insanın yaşamıyla birlikte düşünmek.',
    vision: 'NextLife; katılımı, emeğin görünürlüğünü ve birlikte çalışabilir dijital hizmetleri merkeze alan bir platform ve ekosistem girişimidir. Amacımız, kurumların dönüşümünü insanların ihtiyaçları ve haklarıyla birlikte ele almak.',
    framework: 'NextLife Framework, bu vizyonun ortak mimarisini, modül tanımlarını, entegrasyon kurallarını ve araştırmadan uygulamaya geçiş çalışmalarını barındırır.',
    workspacesTitle: 'Düşünceden ortak üretime.',
    workspacesLead: 'Fikirleri geliştirmek, yazılım üretimini planlamak ve katkıyı görünür kılmak için üç çalışma alanı.',
    workspaces: [
      'Fikirlerin tartışıldığı, araştırmaların ve proje önerilerinin birlikte geliştirildiği çalışma alanı.',
      'GitLab tabanlı, yerel öncelikli yazılım geliştirme ortamı için hazırlanan platform önerisi.',
      'Projelerdeki emeği, katkının kanıtlarını ve doğrulama süreçlerini kayıt altına almayı hedefleyen çalışma alanı.'
    ],
    read: 'Çalışma alanını incele',
    research: 'NextAgora’da geliştirilen fikirler, Human-Centered Universe içindeki hikâyeler ve düşünce deneyleriyle araştırılabilir. Ortaya çıkan sorular yeniden tartışmaya döner; kurgusal senaryolar bilimsel kanıt yerine geçmez.',
    video: 'NextLife tanıtım videosunu izle',
    impactKicker: '02 / GERİ BİLDİRİMDEN ETKİYE',
    impactTitle: 'Dinlemekle başlar. Etkisini anlamakla devam eder.',
    impactLead: 'NextVoice ile bireysel geri bildirim ve deneyim verileri; NextVote ile toplu bilgi ve yetkili karar süreçleri tasarlanıyor. Her geri bildirim için üç olasılık değerlendirilir:',
    steps: [
      { title: 'Gerekçeli yanıt', text: 'İhtiyaç anlaşılır, değerlendirme ve verilen yanıt kayıt altına alınır.' },
      { title: 'Gerektiğinde görev', text: 'Operasyonel bir adım gerekiyorsa NextTask üzerinden kurum içi görev ele alınır.' },
      { title: 'Onayla dönüşüm projesi', text: 'Yapısal değişim gerektiğinde ve yetkili onayladığında NextProject ile proje planlanır.' }
    ],
    resultTitle: 'Peki, insanların yaşamında ne değişti?',
    result: 'NextResult; faydayı, hak güvencelerini ve olası zararları kanıtla değerlendirmek için önerilen ortak modüldür. Yapay zekâ destekli değerlendirme insan onayı gerektirir.',
    impactNote: 'Bu model tasarım aşamasındadır. Çalışan bir etki servisi veya doğrulanmış sonuç algoritması henüz bulunmuyor. Görev veya proje açılmamasının gerekçesi de kaydedilir.',
    catalogKicker: '03 / MODÜLER EKOSİSTEM',
    catalogTitle: 'Ortak bir yaklaşım. Birbirini tamamlayan modüller.',
    catalogLead: 'Kimlikten katılıma, belgelerden kurumsal dönüşüme uzanan 28 uygulama modülünün tanımlarını keşfedin.',
    documentation: 'Modül belgeleri',
    status: 'Tasarım ve belgelendirme aşamasında',
    statusText: 'Framework içindeki bu modül klasörleri belge iskeletleridir. Uygulama kodları ve kuruma özel yapılandırmalar henüz bu depoya taşınmadı; bu liste hizmetlerin kullanıma hazır olduğu anlamına gelmez.',
    coreTitle: 'Ortak çekirdek, izlenebilir entegrasyon.',
    coreText: 'NextID-Core, NextRole-Core ve NextLog-Core, kaynak sürümleri sabitlenmiş bir entegrasyon kataloğunda bir araya gelir. Her bileşenin gelişim ve lisans durumu ayrıdır; kataloğa eklenmesi üretime alındığı anlamına gelmez.',
    coreRead: 'Core kataloğunu incele',
    access: 'Framework deposu şu anda özeldir. Belge bağlantıları için yetkili bir GitHub hesabı gerekir.',
    ctaTitle: 'Birlikte düşünelim. Birlikte geliştirelim.',
    ctaText: 'Vizyonu, mimariyi ve katkı kayıtlarını inceleyin; kurumunuzda sunulan uygulamalara NextID ile erişin.',
    frameworkLink: 'NextLife Framework',
    founder: 'Kurucu fikir ve tasarım yönü:',
    contributors: 'Katkı ve atıf kayıtları'
  },
  en: {
    nav: ['Vision', 'Workspaces', 'Impact model', 'Ecosystem'],
    eyebrow: 'HUMAN-CENTERED DIGITAL TRANSFORMATION',
    title: 'Digital life.', accent: 'People at its heart.',
    lead: 'Connecting people, organizations and research. To think together, develop responsibly and create value in everyday life.',
    explore: 'Explore our approach',
    principles: ['Participation', 'Accountability', 'Human rights'],
    diagramLabel: 'FROM IDEAS TO EVERYDAY LIFE',
    diagram: ['Think together', 'Develop through participation', 'Put ideas into practice responsibly', 'Evaluate human outcomes'],
    diagramNote: 'People at every step. Responsibility in every decision.',
    facts: ['shared workspaces', 'module specifications', 'shared architecture'],
    visionKicker: '01 / VISION',
    visionTitle: 'Thinking about technology through human experience.',
    vision: 'NextLife is a platform and ecosystem initiative centered on participation, recognition of contributions and interoperable digital services. We aim to connect institutional transformation with people’s needs and rights.',
    framework: 'NextLife Framework brings together the shared architecture, module specifications, integration conventions and research-to-practice work behind this vision.',
    workspacesTitle: 'From ideas to shared creation.',
    workspacesLead: 'Three workspaces for developing ideas, planning software development and recognizing contributions.',
    workspaces: [
      'A workspace for deliberation, collaborative research and the development of project proposals.',
      'A proposal for a local-first software development platform built around GitLab.',
      'A workspace that aims to document contributions, their evidence and verification across projects.'
    ],
    read: 'Explore the workspace',
    research: 'Ideas developed in NextAgora can be explored through stories and thought experiments in Human-Centered Universe. The resulting questions return to discussion; fictional scenarios are not empirical evidence.',
    video: 'Watch the NextLife introduction',
    impactKicker: '02 / FROM FEEDBACK TO IMPACT',
    impactTitle: 'Start by listening. Keep learning from the outcomes.',
    impactLead: 'NextVoice is designed for individual feedback and experience data; NextVote for collective information and authorized decisions. Every feedback is assessed for three possible responses:',
    steps: [
      { title: 'A reasoned response', text: 'Understand the need and record the assessment and response.' },
      { title: 'A task when needed', text: 'Consider an internal task through NextTask when operational action is required.' },
      { title: 'An authorized transformation project', text: 'Plan a project through NextProject when structural change is justified and approved.' }
    ],
    resultTitle: 'What actually changed in people’s lives?',
    result: 'NextResult is a proposed shared module for evaluating benefits, rights safeguards and potential harms with evidence. AI-assisted evaluation requires human approval.',
    impactNote: 'This model is at the design stage. No impact service or validated outcome algorithm has been implemented. Reasons for not creating a task or project are also recorded.',
    catalogKicker: '03 / MODULAR ECOSYSTEM',
    catalogTitle: 'A shared approach. Complementary modules.',
    catalogLead: 'Explore specifications for 28 application modules, from identity and participation to documents and institutional transformation.',
    documentation: 'Module documentation',
    status: 'Design and documentation stage',
    statusText: 'These module folders in the Framework are documentation scaffolds. Application code and institution-specific configuration have not yet been migrated into this repository; this catalog does not indicate service availability.',
    coreTitle: 'A shared core with traceable integration.',
    coreText: 'NextID-Core, NextRole-Core and NextLog-Core are linked through an integration catalog with pinned source versions. Each component has its own development and licensing status; inclusion does not mean production deployment.',
    coreRead: 'Explore the Core catalog',
    access: 'The Framework repository is currently private. Documentation links require an authorized GitHub account.',
    ctaTitle: 'Think together. Build together.',
    ctaText: 'Explore the vision, architecture and contribution records, or access your institution’s available applications with NextID.',
    frameworkLink: 'NextLife Framework',
    founder: 'Founding concept and design direction:',
    contributors: 'Contribution and attribution records'
  },
  ar: {
    nav: ['الرؤية', 'مساحات العمل', 'نموذج الأثر', 'المنظومة'],
    eyebrow: 'التحول الرقمي المتمحور حول الإنسان',
    title: 'الحياة الرقمية.', accent: 'الإنسان في قلبها.',
    lead: 'نجمع الأفراد والمؤسسات والبحث العلمي للتفكير معاً والتطوير بمسؤولية وتحقيق فائدة في الحياة اليومية.',
    explore: 'اكتشف نهجنا',
    principles: ['المشاركة', 'المساءلة', 'حقوق الإنسان'],
    diagramLabel: 'من الأفكار إلى الحياة اليومية',
    diagram: ['نفكر معاً', 'نطور بالمشاركة', 'نطبق بمسؤولية', 'نقيّم الأثر على الإنسان'],
    diagramNote: 'الإنسان في كل خطوة. والمسؤولية في كل قرار.',
    facts: ['مساحات عمل مشتركة', 'تعريفاً للوحدات', 'بنية مشتركة'],
    visionKicker: '01 / الرؤية',
    visionTitle: 'نفهم التكنولوجيا من خلال التجربة الإنسانية.',
    vision: 'NextLife مبادرة لمنصة ومنظومة تركز على المشاركة وتقدير المساهمات والخدمات الرقمية القابلة للتكامل. نهدف إلى ربط التحول المؤسسي باحتياجات الناس وحقوقهم.',
    framework: 'يجمع NextLife Framework البنية المشتركة وتعريفات الوحدات وقواعد التكامل ومساحات الانتقال من البحث إلى التطبيق التي تدعم هذه الرؤية.',
    workspacesTitle: 'من الأفكار إلى الإنتاج المشترك.',
    workspacesLead: 'ثلاث مساحات لتطوير الأفكار وتخطيط تطوير البرمجيات وإبراز المساهمات.',
    workspaces: [
      'مساحة للنقاش والبحث التعاوني وتطوير مقترحات المشاريع.',
      'مقترح لمنصة تطوير برمجيات تعطي الأولوية للعمل المحلي وتعتمد على GitLab.',
      'مساحة تهدف إلى توثيق المساهمات وأدلتها وعمليات التحقق منها عبر المشاريع.'
    ],
    read: 'استكشف مساحة العمل',
    research: 'يمكن استكشاف أفكار NextAgora من خلال القصص والتجارب الفكرية في Human-Centered Universe. تعود الأسئلة الناتجة إلى النقاش؛ فالسيناريوهات الخيالية ليست أدلة تجريبية.',
    video: 'شاهد الفيديو التعريفي لـ NextLife',
    impactKicker: '02 / من الملاحظات إلى الأثر',
    impactTitle: 'نبدأ بالاستماع. ونتعلم من النتائج.',
    impactLead: 'يُصمم NextVoice للملاحظات الفردية وبيانات التجربة، وNextVote للمعلومات الجماعية والقرارات المخولة. تُقيّم كل ملاحظة وفق ثلاثة احتمالات:',
    steps: [
      { title: 'رد مبرر', text: 'فهم الحاجة وتوثيق التقييم والرد.' },
      { title: 'مهمة عند الحاجة', text: 'دراسة مهمة داخلية عبر NextTask عندما يلزم إجراء تشغيلي.' },
      { title: 'مشروع تحول معتمد', text: 'تخطيط مشروع عبر NextProject عندما يكون التغيير الهيكلي مبرراً ومعتمداً.' }
    ],
    resultTitle: 'ما الذي تغير فعلاً في حياة الناس؟',
    result: 'NextResult وحدة مشتركة مقترحة لتقييم الفوائد وضمانات الحقوق والأضرار المحتملة بالأدلة. يتطلب التقييم المدعوم بالذكاء الاصطناعي موافقة بشرية.',
    impactNote: 'هذا النموذج في مرحلة التصميم. لم تُنفذ خدمة أثر أو خوارزمية نتائج معتمدة بعد. تُسجل أيضاً أسباب عدم إنشاء مهمة أو مشروع.',
    catalogKicker: '03 / منظومة الوحدات',
    catalogTitle: 'نهج مشترك. ووحدات متكاملة.',
    catalogLead: 'اكتشف تعريفات 28 وحدة تطبيق، من الهوية والمشاركة إلى الوثائق والتحول المؤسسي.',
    documentation: 'وثائق الوحدات',
    status: 'في مرحلة التصميم والتوثيق',
    statusText: 'مجلدات هذه الوحدات في Framework هي هياكل توثيقية. لم تُنقل شيفرة التطبيقات وإعدادات المؤسسات إلى هذا المستودع بعد؛ ولا يعني هذا الكتالوج أن الخدمات جاهزة للاستخدام.',
    coreTitle: 'نواة مشتركة وتكامل قابل للتتبع.',
    coreText: 'يربط كتالوج التكامل NextID-Core وNextRole-Core وNextLog-Core بإصدارات مصدر محددة. لكل مكون حالة تطوير وترخيص خاصة؛ ولا تعني إضافته نشره للإنتاج.',
    coreRead: 'استكشف كتالوج Core',
    access: 'مستودع Framework خاص حالياً. تتطلب روابط الوثائق حساب GitHub مخولاً.',
    ctaTitle: 'نفكر معاً. ونطور معاً.',
    ctaText: 'استكشف الرؤية والبنية وسجلات المساهمات، أو ادخل إلى تطبيقات مؤسستك المتاحة عبر NextID.',
    frameworkLink: 'NextLife Framework',
    founder: 'الفكرة التأسيسية والتوجه التصميمي:',
    contributors: 'سجلات المساهمات والإسناد'
  }
};

// German uses canonical English for the existing long-form landing content.
export const LANDING_COPY: Record<AppLanguage, LandingCopy> = { ...BASE_LANDING_COPY, de: BASE_LANDING_COPY.en };
