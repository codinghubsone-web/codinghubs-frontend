import axios from "../lib/axios";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { getNextPageNumber, normalizePagination, queryParams } from "../lib/pagination";

export const REVIEW_PAGE_SIZE = 9;

export type Review = {
  id: string;
  rating: number;
  review: string;
  reviewedBy: string;
  courseName: string;
  createdAt?: string;
  updatedAt?: string;
};

export type ReviewsPage = {
  reviews: Review[];
  pagination: ReturnType<typeof normalizePagination>;
};

type ReviewsResponse = {
  statusCode: number;
  data: {
    reviews: Review[];
    pagination?: {
      total: number;
      page: number;
      limit: number;
      totalPages: number;
      hasNextPage: boolean;
      hasPreviousPage: boolean;
    };
  };
  success: boolean;
  message: string;
};

export const getReviews = async ({
  page,
  limit,
}: {
  page: number;
  limit: number;
}): Promise<ReviewsPage> => {
  const response = await axios.get<ReviewsResponse>("/review", {
    params: queryParams(page, limit),
  });
  const payload = response.data?.data;
  return {
    reviews: Array.isArray(payload?.reviews) ? payload.reviews : [],
    pagination: normalizePagination(payload?.pagination, page, limit),
  };
};

export const useReviews = () => {
  return useQuery({
    queryKey: ["reviews", "home"],
    queryFn: async () => {
      const page = await getReviews({ page: 1, limit: 3 });
      return page.reviews.slice(0, 3);
    },
  });
};

export const useReviewsInfinite = () => {
  return useInfiniteQuery({
    queryKey: ["reviews", REVIEW_PAGE_SIZE],
    queryFn: ({ pageParam }) =>
      getReviews({
        page: pageParam,
        limit: REVIEW_PAGE_SIZE,
      }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => getNextPageNumber(lastPage?.pagination),
  });
};
