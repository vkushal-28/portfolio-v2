import { projectCategories, type ProjectCategory } from './types'

export type WorkFilter = 'All' | ProjectCategory

/** Copy for the Projects section. Project content lives in `projects.ts`. */
export const work = {
  header: { index: '05', label: 'Selected work' },
  title: 'Projects',
  filters: [
    { value: 'All', label: 'All' },
    ...projectCategories.map((cat) => ({ value: cat, label: cat })),
  ] satisfies { value: WorkFilter; label: string }[],
  filterLabel: 'Filter projects',
  caseStudyLabel: 'Open case study',
  liveLabel: 'Live',
  codeLabel: 'Code',
  screenshotPlaceholder: '[ screenshot ]',
  modal: {
    closeLabel: 'Close case study',
    prevLabel: 'Previous project',
    nextLabel: 'Next project',
    overviewLabel: 'Overview',
    highlightsLabel: 'Highlights',
    detailsLabel: 'Details',
    stackLabel: 'Stack',
    /** Labels for the `meta` parts, in order (e.g. `2026 · Solo project · Live`). */
    factLabels: ['Year', 'Type', 'Status'],
    liveCta: 'Visit live site',
    codeCta: 'View source',
    nextUp: 'Next project',
    keyHint: 'Esc to close · ← → to browse',
  },
}
