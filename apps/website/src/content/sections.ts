export const SECTIONS = [{ id: 'home' }, { id: 'ads' }, { id: 'web' }, { id: 'pos' }, { id: 'contact' }] as const

export type SectionId = (typeof SECTIONS)[number]['id']

export const sectionIndex = (id: SectionId) => SECTIONS.findIndex((section) => section.id === id)
