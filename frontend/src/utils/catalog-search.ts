const RELATED_TERMS: Record<string, string[]> = {
  computer: ['laptop', 'notebook'],
  computadores: ['laptop', 'notebook', 'computer'],
  computador: ['laptop', 'notebook', 'computer'],
  laptop: ['notebook', 'computer'],
  laptops: ['notebooks', 'computer'],
  notebook: ['laptop', 'computer'],
  notebooks: ['laptops', 'computer'],
  portátil: ['laptop', 'notebook'],
  portatil: ['laptop', 'notebook'],
};

function normalizeSearchTerm(term: string): string {
  return term.normalize('NFD').replace(/\p{M}/gu, '').trim().toLocaleLowerCase('en-US');
}

export function getRelatedSearchTerms(query: string): string[] {
  const normalizedQuery = normalizeSearchTerm(query);
  const queryWords = normalizedQuery.split(/\s+/);
  const alternatives = new Set<string>();

  for (const [word, aliases] of Object.entries(RELATED_TERMS)) {
    const normalizedWord = normalizeSearchTerm(word);

    if (normalizedQuery === normalizedWord) {
      aliases.forEach((alias) => alternatives.add(alias));
    } else if (queryWords.includes(normalizedWord)) {
      for (const alias of aliases) {
        alternatives.add(queryWords.map((queryWord) => (queryWord === normalizedWord ? alias : queryWord)).join(' '));
      }
    }
  }

  alternatives.delete(normalizedQuery);
  return [...alternatives];
}

export function getSearchSuggestions(query: string): string[] {
  return getRelatedSearchTerms(query).slice(0, 3);
}
