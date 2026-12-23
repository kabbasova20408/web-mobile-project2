export function ratingSummary(reviews) {
  const distribution = [0, 0, 0, 0, 0];
  for (const review of reviews) {
    if (Number.isInteger(review.rating) && review.rating >= 1 && review.rating <= 5) {
      distribution[review.rating - 1] += 1;
    }
  }
  const count = distribution.reduce((sum, value) => sum + value, 0);
  const total = distribution.reduce((sum, value, index) => sum + value * (index + 1), 0);
  return { count, average: count ? total / count : null, distribution };
}

export function requestEligibility(listing, availability, user, now = Date.now()) {
  if (listing.status === 'archived') return { allowed: false, reason: 'This listing is archived.' };
  if (listing.status !== 'active') return { allowed: false, reason: 'This listing is inactive.' };
  if (listing.expired) return { allowed: false, reason: 'The pickup window has ended.' };
  const windows = availability.filter(period => period.requestable &&
    period.availableQuantity > 0 && Date.parse(period.endAt) > now);
  if (!listing.requestable || windows.length === 0) {
    return { allowed: false, reason: 'No packages are currently available.' };
  }
  if (!user) return { allowed: false, reason: 'Select a customer account to reserve.' };
  if (user.id === listing.providerId) return { allowed: false, reason: 'You cannot reserve your own listing.' };
  if (!user.roles?.includes('consumer')) return { allowed: false, reason: 'Only customers can reserve food.' };
  return { allowed: true, availabilityId: windows[0].id };
}
