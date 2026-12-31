export const SECTIONS = [
  { id: 'home', label: '首頁', block: { top: '#8fb35c', left: '#8a6a4a', right: '#6f5339' } },
  { id: 'ads', label: '廣告', block: { top: '#d9404c', left: '#be1e2d', right: '#8f1521' } },
  { id: 'web', label: '網站', block: { top: '#e9eeec', left: '#c3ccca', right: '#98a4a2' } },
  { id: 'pos', label: 'POS', block: { top: '#d8ae6e', left: '#b98a4d', right: '#8f6838' } },
  { id: 'contact', label: '聯絡', block: { top: '#ffe39a', left: '#f2bf55', right: '#c78f2e' } },
] as const

export type SectionId = (typeof SECTIONS)[number]['id']

export const sectionIndex = (id: SectionId) => SECTIONS.findIndex((section) => section.id === id)
