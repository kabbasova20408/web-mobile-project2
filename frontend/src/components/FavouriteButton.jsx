import { useFavourites } from '../context/FavouritesContext.jsx';

export default function FavouriteButton({ listingId }) {
  const { has, toggle, enabled } = useFavourites();
  const on = has(listingId);
  return (
    <button className={`fav ${on ? 'on' : ''}`} aria-pressed={on} disabled={!enabled}
      title={enabled ? undefined : 'Select a user first'} onClick={() => toggle(listingId)}>
      {on ? '♥ Saved' : '♡ Save'}
    </button>
  );
}