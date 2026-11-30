import { describe, expect, it } from 'vitest';
import { GlobalSearchService } from './global-search.service';

describe('GlobalSearchService', () => {
  it('filters registered items by query and permission', () => {
    const service = new GlobalSearchService();

    service.register([
      {
        id: 'test-private-app',
        title: 'NextPrivate',
        description: 'Özel uygulama',
        route: '/home/private',
        icon: 'PR',
        type: 'apps',
        keywords: ['gizli'],
        permission: 'private.view'
      }
    ]);

    expect(service.search('gizli', 'all', () => false)).toHaveLength(0);
    expect(service.search('gizli', 'all', (permission) => permission === 'private.view')).toHaveLength(1);
  });

  it('removes module items when registration is disposed', () => {
    const service = new GlobalSearchService();
    const unregister = service.register([
      {
        id: 'test-module',
        title: 'Test Module',
        description: 'Test',
        route: '/home/test',
        icon: 'TM',
        type: 'apps',
        keywords: ['test']
      }
    ]);

    expect(service.search('Test Module', 'apps', () => true)).toHaveLength(1);
    unregister();
    expect(service.search('Test Module', 'apps', () => true)).toHaveLength(0);
  });
});
