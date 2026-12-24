import { useMemo } from 'react';
import { getCategories } from '../api/listings.js';
import { useAsync } from './useAsync.js';

export function useCategories() {
  const { data, error, loading } = useAsync(getCategories, []);
  const byId = useMemo(() => Object.fromEntries((data ?? []).map((c) => [c.id, c])), [data]);
  return { categories: data ?? [], byId, error, loading };
}
