export interface AdminReview extends Record<string, unknown> {
  _id: string;
  reviewId?: string;
  patientId?: string;
  patientName?: string;
  rating: number;
  comment?: string;
  createdAt: string | Date;
  targetId: string;
  targetName: string;
  targetType: 'doctor' | 'hospital';
  specialization?: string;
  flagged?: boolean;
  flagReason?: string;
}

export interface ReviewsQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  minRating?: number;
  maxRating?: number;
  targetType?: string;
  startDate?: string;
  endDate?: string;
}
