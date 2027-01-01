import { site } from '@/config/site'

export const NAV_LINKS = [
  { id: 'services', label: '服務項目', block: { top: '#8fb35c', left: '#8a6a4a', right: '#6f5339' } },
  { id: 'ads', label: '廣告與社群', block: { top: '#d9404c', left: '#be1e2d', right: '#8f1521' } },
  { id: 'process', label: '合作流程', block: { top: '#6b6b6b', left: '#3d3d3d', right: '#1a1a1a' } },
  { id: 'web', label: '網站製作', block: { top: '#e3e9e7', left: '#bcc6c4', right: '#94a09e' } },
  { id: 'pos', label: site.restaurantSystem.name, block: { top: '#d8ae6e', left: '#b98a4d', right: '#8f6838' } },
  { id: 'faq', label: '常見問題', block: { top: '#9ccfe0', left: '#5fa9c4', right: '#3f86a1' } },
]
