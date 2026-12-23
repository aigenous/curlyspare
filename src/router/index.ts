import type { RouteRecordRaw } from 'vue-router'
import { assertRegistry, categories } from '../registry'
import { assertPublishedSlugs, publicTools } from '../registry/published'

assertRegistry()
assertPublishedSlugs()

export const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'home',
    component: () => import('../pages/HomePage.vue'),
  },
  {
    path: '/ulubione',
    name: 'favourites',
    component: () => import('../pages/ToolListPage.vue'),
    meta: { list: 'favourites' },
  },
  {
    path: '/ostatnio-uzywane',
    name: 'recents',
    component: () => import('../pages/ToolListPage.vue'),
    meta: { list: 'recents' },
  },
  {
    path: '/narzedzia',
    name: 'all-tools',
    component: () => import('../pages/ToolListPage.vue'),
    meta: { list: 'all' },
  },
  ...categories.map((category) => ({
    path: `/kategoria/${category}`,
    name: `category-${category}`,
    component: () => import('../pages/ToolListPage.vue'),
    meta: { list: 'category', category },
  })),
  ...publicTools().map((tool) => ({
    path: `/${tool.slug}`,
    name: tool.slug,
    component: () => import('../pages/ToolPage.vue'),
    meta: { slug: tool.slug },
  })),
  {
    path: '/regulamin',
    name: 'terms',
    component: () => import('../pages/LegalPage.vue'),
    meta: { page: 'terms' },
  },
  {
    path: '/polityka-prywatnosci',
    name: 'privacy',
    component: () => import('../pages/LegalPage.vue'),
    meta: { page: 'privacy' },
  },
  {
    path: '/operator',
    name: 'operator',
    component: () => import('../pages/LegalPage.vue'),
    meta: { page: 'operator' },
  },
  {
    path: '/licencje',
    name: 'licences',
    component: () => import('../pages/LicencesPage.vue'),
  },
  {
    path: '/404',
    name: 'not-found',
    component: () => import('../pages/NotFound.vue'),
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'catch-all',
    component: () => import('../pages/NotFound.vue'),
  },
]
