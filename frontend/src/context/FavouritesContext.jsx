import { createContext, useContext, useMemo } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage.js';
import { UserContext } from './UserContext.jsx';

const FavouritesContext = createContext(null);
export const useFavourites = () => useContext(FavouritesContext);

export function FavouritesProvider({ children }) {
  const { selectedUserId } = useContext(UserContext);
  const [ids, setIds] = useLocalStorage(`fr:favourites:${selectedUserId || 'anonymous'}`, []);

  const value = useMemo(() => {
    const remove = (id) => setIds((prev) => prev.filter((x) => x !== id));
    const toggle = (id) =>
      setIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    return { ids, has: (id) => ids.includes(id), toggle, remove, enabled: Boolean(selectedUserId) };
  }, [ids, setIds, selectedUserId]);

  return <FavouritesContext.Provider value={value}>{children}</FavouritesContext.Provider>;
}