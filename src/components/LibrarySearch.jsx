import React, { useRef } from 'react';

export function matchesSearch(query, ...fields) {
  const normalize = text => text.toLowerCase().replaceAll('colour', 'color');
  const haystack = normalize(fields.flat().join(' '));
  return normalize(query.trim()).split(/\s+/).every(word => haystack.includes(word));
}

export default function LibrarySearch({
  section, query, onQuery, categories, category, onCategory, children,
  count, total, onClear, dark, emptyHint,
}) {
  const search = useRef(null);
  return (
    <div className="library-search" data-theme={dark ? 'dark' : 'light'}>
      <div className="library-controls">
        <input ref={search} type="search" aria-label={'Search ' + section}
          placeholder={section === 'tokens' ? 'Find a token...' : 'Search ' + section + ' by name or category'}
          value={query} onChange={event => onQuery(event.target.value)} />
        {categories && (
          <select aria-label="Filter by category" value={category}
            onChange={event => onCategory(event.target.value)}>
            <option value="">All categories</option>
            {categories.map(name => <option key={name}>{name}</option>)}
          </select>
        )}
        <span aria-live="polite">{count} of {total} shown</span>
        {(query || category) && (
          <button type="button" onClick={() => { onClear(); search.current?.focus(); }}>Clear filters</button>
        )}
      </div>
      {children}
      {!count && (
        <div role="status" className="library-empty">
          <strong>{section === 'tokens' ? 'No matching tokens.' : 'No ' + section + ' match your search.'}</strong>
          <span>{emptyHint || 'Try another name or clear the filters to see all ' + section + '.'}</span>
        </div>
      )}
    </div>
  );
}
