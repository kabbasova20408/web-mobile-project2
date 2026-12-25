import { useState } from "react";
import { money } from "../utils/format";

export default function ReservationForm({
  listing,
  onCancel
}) {
  const [quantity, setQuantity] = useState(1);

  const available = listing.availableQuantity;

  const isValid =
    Number.isInteger(quantity) &&
    quantity >= 1 &&
    quantity <= available;

  const totalPrice = listing.price * quantity;

  const savings =
    (listing.attributes.originalPrice - listing.price) * quantity;

  if (listing.expired) {
    return <p>This listing has expired.</p>;
  }

  if (available === 0) {
    return <p>This listing is sold out.</p>;
  }

  return (
    <section>
      <h2>Reserve Food</h2>

      <h3>{listing.title}</h3>

      <p>Available packages: {available}</p>

      <p>Price per package: {money(listing.price)}</p>

      <label htmlFor="quantity">Quantity</label>

      <input
        id="quantity"
        type="number"
        min="1"
        max={available}
        value={quantity}
        onChange={(e) => setQuantity(
          e.target.value === "" ? "" : Number(e.target.value)
        )}
      />

      {!isValid && (
        <p role="alert">
          Please enter a whole number between 1 and {available}.
        </p>
      )}

      {isValid && (
        <div>
          <h3>Reservation Summary</h3>
          <p>Quantity: {quantity}</p>
          <p>Total price: {money(totalPrice)}</p>
          <p>Potential savings: {money(savings)}</p>
        </div>
      )}

      <button type="button" onClick={onCancel}>
        Cancel
      </button>
    </section>
  );
}