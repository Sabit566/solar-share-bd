export interface Review {
  reviewId: string;
  listingId: string;
  subscriptionId: string;
  userId: string;
  userName?: string;
  userAvatar?: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface CreateReviewInput {
  listingId: string;
  subscriptionId: string;
  rating: number;
  comment: string;
}
