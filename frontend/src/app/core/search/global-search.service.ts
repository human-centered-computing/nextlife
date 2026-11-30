import { Injectable, signal } from '@angular/core';

export type GlobalSearchScope = 'all' | 'apps' | 'actions' | 'help';

export interface GlobalSearchItem {
  id: string;
  title: string;
  description: string;
  route: string;
  icon: string;
  type: Exclude<GlobalSearchScope, 'all'>;
  keywords: string[];
  permission?: string;
}

@Injectable({ providedIn: 'root' })
export class GlobalSearchService {
  private readonly catalog = signal<GlobalSearchItem[]>(DEFAULT_SEARCH_ITEMS);

  readonly items = this.catalog.asReadonly();

  register(items: GlobalSearchItem[]): () => void {
    const ids = new Set(items.map((item) => item.id));
    this.catalog.update((current) => [...current.filter((item) => !ids.has(item.id)), ...items]);

    return () => this.catalog.update((current) => current.filter((item) => !ids.has(item.id)));
  }

  search(query: string, scope: GlobalSearchScope, hasPermission: (permission?: string) => boolean): GlobalSearchItem[] {
    const normalizedQuery = this.normalize(query);

    return this.catalog()
      .filter((item) => hasPermission(item.permission))
      .filter((item) => scope === 'all' || item.type === scope)
      .filter((item) => {
        if (!normalizedQuery) {
          return item.type === 'apps';
        }

        return this.normalize([item.title, item.description, ...item.keywords].join(' ')).includes(normalizedQuery);
      })
      .slice(0, 7);
  }

  private normalize(value: string): string {
    return value
      .toLocaleLowerCase('tr-TR')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }
}

const DEFAULT_SEARCH_ITEMS: GlobalSearchItem[] = [
  { id: 'app-nextid', title: 'NextID', description: 'Kimlik ve erişim yönetimi', route: '/nextid', icon: 'ID', type: 'apps', keywords: ['kimlik', 'giriş', 'kullanıcı', 'oturum'], permission: 'nextid.view' },
  { id: 'app-nextrole', title: 'NextRole', description: 'Rol, grup ve yetki yönetimi', route: '/nextrole', icon: 'RL', type: 'apps', keywords: ['rol', 'yetki', 'izin', 'grup'], permission: 'nextrole.view' },
  { id: 'app-nextlog', title: 'NextLog', description: 'Merkezi denetim ve sistem kayıtları', route: '/nextlog', icon: 'LG', type: 'apps', keywords: ['log', 'hata', 'denetim', 'olay'], permission: 'nextlog.view' },
  { id: 'app-nexttask', title: 'NextTask', description: 'Görev ve iş takibi', route: '/nexttask', icon: 'TS', type: 'apps', keywords: ['görev', 'iş', 'takip'], permission: 'nexttask.view' },
  { id: 'app-nextview', title: 'NextView', description: 'Raporlama ve panolar', route: '/nextview', icon: 'VW', type: 'apps', keywords: ['rapor', 'analiz', 'pano', 'veri'], permission: 'nextview.view' },
  { id: 'app-nextdocs', title: 'NextDocs', description: 'Belge ve storage erişimi', route: '/nextdocs', icon: 'DC', type: 'apps', keywords: ['belge', 'doküman', 'dosya', 'storage'], permission: 'nextdocs.portal' },
  { id: 'app-nextmessage', title: 'NextMessage', description: 'Kurumsal mesajlaşma ve ekip koordinasyonu', route: '/nextmessage', icon: 'MS', type: 'apps', keywords: ['mesaj', 'sohbet', 'chat', 'mattermost', 'bildirim'], permission: 'nextmessage.view' },
  { id: 'app-nextsupport', title: 'NextSupport', description: 'Teknik destek ve ticket yönetimi', route: '/nextsupport', icon: 'SP', type: 'apps', keywords: ['destek', 'ticket', 'sla', 'talep'], permission: 'nextsupport.view' },
  { id: 'action-create', title: 'Yeni kayıt oluştur', description: 'Erişebildiğiniz serviste yeni bir kayıt başlatın', route: '/home', icon: '+', type: 'actions', keywords: ['ekle', 'oluştur', 'yeni'] },
  { id: 'action-tasks', title: 'Bekleyen görevler', description: 'Size atanan açık görevleri görüntüleyin', route: '/nexttask', icon: 'TS', type: 'actions', keywords: ['bekleyen', 'atama', 'açık'], permission: 'nexttask.view' },
  { id: 'action-events', title: 'Sistem olayları', description: 'Son hata ve denetim kayıtlarını inceleyin', route: '/nextlog', icon: 'LG', type: 'actions', keywords: ['sistem', 'olay', 'hata'], permission: 'nextlog.view' },
  { id: 'help-guide', title: 'Kullanım kılavuzu', description: 'NextLife kullanım dokümantasyonu', route: '/home', icon: '?', type: 'help', keywords: ['yardım', 'dokümantasyon', 'rehber'] },
  { id: 'help-support', title: 'Destek talebi', description: 'Destek ekibine yeni talep iletin', route: '/nextsupport', icon: 'DS', type: 'help', keywords: ['destek', 'talep', 'sorun'], permission: 'nextsupport.view' }
];
