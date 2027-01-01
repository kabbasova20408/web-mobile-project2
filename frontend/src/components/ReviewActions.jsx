import { useState } from "react";
import { useAsync } from "../hooks/useAsync";
import { getCompletedTransactions } from "../api/reviews";
import { Loading, ErrorMessage } from "./States";
import ReviewForm from "./ReviewForm";

export default function ReviewActions({
  userId,
  listingId,
  reviews,
  onSuccess
}) {
  const [selectedTransaction, setSelectedTransaction] = useState(null);

  const { data, loading, error, reload } = useAsync(
    () => getCompletedTransactions(userId, listingId),
    [userId, listingId]
  );

  if (loading) {
    return <Loading label="Checking review eligibility..." />;
  }

  if (error) {
    return <ErrorMessage error={error} onRetry={reload} />;
  }

  if (!data || data.length === 0) {
    return null;
  }

  function findReview(transactionId) {
    return reviews.find(
      (review) =>
        review.transactionId === transactionId &&
        review.authorId === userId
    );
  }

  if (selectedTransaction) {
    return (
      <ReviewForm
        userId={userId}
        transactionId={selectedTransaction.id}
        review={findReview(selectedTransaction.id)}
        onSuccess={() => {
          setSelectedTransaction(null);
          onSuccess();
        }}
        onCancel={() => setSelectedTransaction(null)}
      />
    );
  }

  return (
    <section className="ld-panel">
      <h2>Your reviews</h2>

      {data.map((transaction) => {
        const review = findReview(transaction.id);

        return (
          <div key={transaction.id}>
            <p>Reservation: {transaction.id}</p>

            <button
              type="button"
              onClick={() => setSelectedTransaction(transaction)}
            >
              {review ? "Edit review" : "Write a review"}
            </button>
          </div>
        );
      })}
    </section>
  );
}