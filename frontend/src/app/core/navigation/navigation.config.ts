export interface NavigationItem {
  label: string;
  route: string;
  url?: string;
  icon: string;
  permission?: string;
  description?: string;
}

export interface NextLifeApplication extends NavigationItem {
  section: string;
}

export interface NavigationSection {
  title: string;
  items: NavigationItem[];
}

export const NEXTLIFE_APPLICATIONS: NextLifeApplication[] = [
  { section: 'Kimlik ve Yetki', label: 'NextID', route: '/nextid', icon: 'ID', permission: 'nextid.view', description: 'Kimlik ve erişim yönetimi' },
  { section: 'Kimlik ve Yetki', label: 'NextRole', route: '/nextrole', icon: 'RL', permission: 'nextrole.view', description: 'Rol ve yetki yönetimi' },
  { section: 'Süreçler', label: 'NextFlow', route: '/nextflow', icon: 'FL', permission: 'nextflow.view', description: 'Süreç yönetimi' },
  { section: 'Süreçler', label: 'NextTask', route: '/nexttask', icon: 'TS', permission: 'nexttask.view', description: 'Görev ve iş takibi' },
  { section: 'Süreçler', label: 'NextApproval', route: '/nextapproval', icon: 'AP', permission: 'nextapproval.view', description: 'Onay ve karar akışları' },
  { section: 'Veri ve Katılım', label: 'NextCollect', route: '/nextcollect', icon: 'CL', permission: 'nextcollect.view', description: 'Form, anket ve veri toplama' },
  { section: 'Veri ve Katılım', label: 'NextVote', route: '/nextvote', icon: 'VT', permission: 'nextvote.view', description: 'Oylama ve katılım süreçleri' },
  { section: 'Veri ve Katılım', label: 'NextDocs', route: '/nextdocs', icon: 'DC', permission: 'nextdocs.portal', description: 'Belge ve storage erişimi' },
  { section: 'Operasyon', label: 'NextMessage', route: '/nextmessage', icon: 'MS', permission: 'nextmessage.view', description: 'Kurumsal mesajlaşma ve operasyon koordinasyonu' },
  { section: 'Operasyon', label: 'NextSupport', route: '/nextsupport', icon: 'SP', permission: 'nextsupport.view', description: 'Teknik destek ve SLA yönetimi' },
  { section: 'Analiz ve Sistem', label: 'NextSearch', route: '/nextsearch', icon: 'SR', permission: 'nextsearch.view', description: 'Merkezi arama' },
  { section: 'Analiz ve Sistem', label: 'NextView', route: '/nextview', icon: 'VW', permission: 'nextview.view', description: 'Raporlama ve panolar' },
  { section: 'Analiz ve Sistem', label: 'NextLog', route: '/nextlog', icon: 'LG', permission: 'nextlog.view', description: 'Merkezi denetim ve sistem kayıtları' },
  { section: 'Analiz ve Sistem', label: 'NextDeveloper', route: '/nextdeveloper', icon: 'DV', permission: 'nextdeveloper.view', description: 'Servis kataloğu ve geliştirici araçları' }
];

const applicationSections = ['Kimlik ve Yetki', 'Süreçler', 'Veri ve Katılım', 'Operasyon', 'Analiz ve Sistem'];

export const NEXTLIFE_NAVIGATION: NavigationSection[] = [
  {
    title: 'Kontrol Merkezi',
    items: [
      { label: 'Dashboard', route: '/home', icon: '⌂', description: 'Genel durum ve hızlı erişim' }
    ]
  },
  ...applicationSections.map((title) => ({
    title,
    items: NEXTLIFE_APPLICATIONS.filter((application) => application.section === title)
  }))
];

export function navigationForApplications(applications: NextLifeApplication[], homeUrl?: string): NavigationSection[] {
  return [
    { title: 'Kontrol Merkezi', items: [{ label: 'Dashboard', route: '/home', url: homeUrl, icon: '⌂' }] },
    ...Array.from(new Set(applications.map((app) => app.section))).map((title) => ({
      title, items: applications.filter((app) => app.section === title)
    }))
  ];
}
