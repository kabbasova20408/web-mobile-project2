import { useState } from "react";
import { Link } from "react-router-dom";
import { money, reasonText, errorText } from "../utils/format";
import { checkAvailability, createReservation } from "../api/reservations";

export default function ReservationForm({
  listing,
  availabilityId,
  userId,
  onCancel,
}) {
  const [quantity, setQuantity] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [reservation, setReservation] = useState(null);

  const [available, setAvailable] = useState(listing.availableQuantity);

  const isValid =
    Number.isInteger(quantity) && quantity >= 1 && quantity <= available;

  const totalPrice = listing.price * quantity;

  const savings = (listing.attributes.originalPrice - listing.price) * quantity;

  async function handleSubmit(event) {
    event.preventDefault();

    if (!isValid || submitting || reservation) {
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const result = await checkAvailability(
        listing.id,
        availabilityId,
        quantity
      );

      if (!result.available) {
        if (result.reason === "INSUFFICIENT_CAPACITY") {
          setAvailable(result.availableQuantity);

          setError(
            `You requested ${quantity} packages, but only ${result.availableQuantity} are available.`
          );
        } else {
          setError(reasonText(result.reason));
        }
        return;
      }

      const created = await createReservation(
        userId,
        listing.id,
        availabilityId,
        quantity
      );

      setReservation(created);
    } catch (err) {
      if (
        err.code === "INSUFFICIENT_CAPACITY" &&
        err.details?.availableQuantity !== undefined
      ) {
        setAvailable(err.details.availableQuantity);
      }

      setError(errorText(err));
    } finally {
      setSubmitting(false);
    }
  }

  if (reservation) {
    return (
      <section>
        <h2>Reservation submitted successfully!</h2>
        <p>Food: {listing.title}</p>
        <p>Quantity: {reservation.quantity}</p>
        <p>Total price: {money(reservation.totalPrice)}</p>
        <p>Status: {reservation.status}</p>
        <p><Link to={`/transactions/${reservation.id}`}>View reservation details</Link> · <Link to="/dashboard">Dashboard</Link></p>

        <button type="button" onClick={onCancel}>
          Back to listing
        </button>
      </section>
    );
  }

  if (listing.expired) {
    return <p>This listing has expired.</p>;
  }

  if (available === 0) {
    return (
      <section>
        <p role="alert">This listing is sold out.</p>

        <button type="button" onClick={onCancel}>
          Back to listing
        </button>
      </section>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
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
        disabled={submitting}
        onChange={(e) => {
          setQuantity(e.target.value === "" ? "" : Number(e.target.value));
          setError("");
        }}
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

      {error && <p role="alert">{error}</p>}

      <button type="submit" disabled={!isValid || submitting}>
        {submitting ? "Submitting..." : "Confirm Reservation"}
      </button>

      <button type="button" onClick={onCancel} disabled={submitting}>
        Cancel
      </button>
    </form>
  );
}
