import { useState } from 'react';
import { useCategories } from '../hooks/useCategories.js';
import { errorText, isMoneyInput, toAznInput, toQepik } from '../utils/format.js';

const list = (text) => text.split(',').map((x) => x.trim()).filter(Boolean);

export default function ListingForm({ listing, onSave }) {
  const { categories } = useCategories();
  const a = listing?.attributes;
  const [f, setF] = useState({
    title: listing?.title ?? '', description: listing?.description ?? '', categoryId: listing?.categoryId ?? '',
    price: listing ? toAznInput(listing.price) : '', originalPrice: a ? toAznInput(a.originalPrice) : '',
    quantity: listing?.quantity ?? 1, pickupLocation: a?.pickupLocation ?? '',
    dietaryTags: a?.dietaryTags.join(', ') ?? '', allergens: a?.allergens.join(', ') ?? '',
  });
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const validate = () => {
    if (f.title.trim().length < 3) return 'Title needs at least 3 characters.';
    if (!f.description.trim() || !f.categoryId || !f.pickupLocation.trim()) return 'Fill in all required fields.';
    if (!isMoneyInput(f.price) || !isMoneyInput(f.originalPrice)) return 'Enter valid prices.';
    if (toQepik(f.originalPrice) <= toQepik(f.price)) return 'Original price must be higher than the discounted price.';
    if (!Number.isInteger(Number(f.quantity)) || Number(f.quantity) < 1) return 'Quantity must be at least 1.';
    return '';
  };

  const submit = async (event) => {
    event.preventDefault();
    const invalid = validate();
    setMessage(invalid);
    if (invalid) return;
    setBusy(true);
    try {
      await onSave({
        title: f.title.trim(), description: f.description.trim(), categoryId: f.categoryId,
        price: toQepik(f.price), quantity: Number(f.quantity),
        attributes: {
          originalPrice: toQepik(f.originalPrice), pickupLocation: f.pickupLocation.trim(),
          dietaryTags: list(f.dietaryTags), allergens: list(f.allergens),
        },
      });
      setMessage('Saved.');
    } catch (e) { setMessage(errorText(e)); }
    finally { setBusy(false); }
  };

  const field = (name, label, props) => (
    <label>{label}
      <input value={f[name]} onChange={(e) => setF({ ...f, [name]: e.target.value })} {...props} />
    </label>
  );

  return (
    <form className="filters" onSubmit={submit} noValidate>
      {field('title', 'Title')}
      {field('description', 'Description')}
      <label>Category
        <select value={f.categoryId} onChange={(e) => setF({ ...f, categoryId: e.target.value })}>
          <option value="">Choose</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </label>
      {field('originalPrice', 'Original price (AZN)', { inputMode: 'decimal' })}
      {field('price', 'Discounted price (AZN)', { inputMode: 'decimal' })}
      {field('quantity', 'Packages', { type: 'number', min: 1 })}
      {field('pickupLocation', 'Pickup location')}
      {field('dietaryTags', 'Dietary tags (comma separated)')}
      {field('allergens', 'Allergens (comma separated)')}
      {message && <p role="status">{message}</p>}
      <button disabled={busy}>{busy ? 'Saving…' : 'Save listing'}</button>
    </form>
  );
}
