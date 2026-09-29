// ─────────────────────────────────────────────────────────────
//  useUserSearch
//  Searches users via GET /api/users?search=... with debouncing.
//  Skips the network call when the query is empty.
//
//  Returns: { query, setQuery, results, loading, error }
// ─────────────────────────────────────────────────────────────
import { useCallback, useEffect, useState } from 'react';
import userService from '@/services/userService';
import { useDebounce } from './useDebounce';
import { SEARCH_DEBOUNCE_MS } from '@/utils/constants';

export function useUserSearch() {
  const [query,   setQuery]   = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState(null);

  const debouncedQuery = useDebounce(query, SEARCH_DEBOUNCE_MS);

  const search = useCallback(async (term) => {
    if (!term.trim()) {
      setResults([]);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await userService.getUsers(term.trim());
      setResults(data.users || []);
    } catch (err) {
      setError(err.message);
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    search(debouncedQuery);
  }, [debouncedQuery, search]);

  const clearSearch = useCallback(() => {
    setQuery('');
    setResults([]);
    setError(null);
  }, []);

  return { query, setQuery, results, loading, error, clearSearch };
}

export default useUserSearch;
