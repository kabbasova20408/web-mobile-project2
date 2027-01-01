import { useState } from "react";
import { createReview, updateReview } from "../api/reviews";

export default function ReviewForm({
  userId,
  transactionId,
  review,
  onSuccess,
  onCancel
}) {
  const [rating, setRating] = useState(review?.rating || "");
  const [comment, setComment] = useState(review?.comment || "");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const isEditing = Boolean(review);

  const isValid =
    Number.isInteger(rating) &&
    rating >= 1 &&
    rating <= 5 &&
    comment.length <= 2000;

  async function handleSubmit(event) {
    event.preventDefault();

    if (!isValid || submitting) {
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      if (isEditing) {
        await updateReview(userId, review.id, rating, comment.trim());
      } else {
        await createReview(userId, transactionId, rating, comment.trim());
      }

      onSuccess();
    } catch (err) {
      if (err.code === "DUPLICATE_REVIEW") {
        setError("You have already reviewed this reservation.");
      } else {
        setError(err.message);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="ld-panel">
      <h2>{isEditing ? "Edit review" : "Write a review"}</h2>

      <label htmlFor="rating">Rating</label>
      <select
        id="rating"
        value={rating}
        onChange={(e) =>
          setRating(e.target.value === "" ? "" : Number(e.target.value))
        }
        disabled={submitting}
        required
      >
        <option value="">Select a rating</option>
        {[1, 2, 3, 4, 5].map((star) => (
          <option key={star} value={star}>
            {star} {star === 1 ? "star" : "stars"}
          </option>
        ))}
      </select>

      <label htmlFor="comment">Comment (optional)</label>
      <textarea
        id="comment"
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        maxLength={2000}
        rows={4}
        disabled={submitting}
        placeholder="Share your experience"
      />

      {error && <p role="alert">{error}</p>}

      <button type="submit" disabled={!isValid || submitting}>
        {submitting
          ? "Saving..."
          : isEditing
            ? "Update review"
            : "Submit review"}
      </button>

      <button type="button" onClick={onCancel} disabled={submitting}>
        Cancel
      </button>
    </form>
  );
}