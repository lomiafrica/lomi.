/* @proprietary license */

export type DocsSearchTag = 'start' | 'build' | 'api';

/** Map the top-level docs section to the search-dialog filter chips. */
export function searchTagFromSection(
  section: string | undefined,
): DocsSearchTag | undefined {
  switch (section) {
    case 'start':
    case 'build':
    case 'api':
      return section;
    default:
      return undefined;
  }
}
