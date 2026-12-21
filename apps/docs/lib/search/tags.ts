/* @proprietary license */

export type DocsSearchTag = 'start' | 'build' | 'api' | 'products' | 'resources';

/** Map the top-level docs section to the search-dialog filter chips. */
export function searchTagFromSection(
  section: string | undefined,
): DocsSearchTag | undefined {
  switch (section) {
    case 'start':
    case 'build':
    case 'api':
    case 'products':
    case 'resources':
      return section;
    default:
      return undefined;
  }
}
