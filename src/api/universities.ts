import axios from "../lib/axios";
import { useQuery } from "@tanstack/react-query";
import { queryParams } from "../lib/pagination";

export type UniversityCourse = {
  id: string;
  title: string;
  isActive: boolean;
};

export type University = {
  id: string;
  logo?: string;
  name: string;
  type: string;
  isActive: boolean;
  courses: UniversityCourse[];
  address: string;
  educationType: string;
  isFeatured: boolean;
};

type UniversitiesResponse = {
  statusCode: number;
  data: {
    universities: University[];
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

export const getUniversities = async () => {
  const response = await axios.get<UniversitiesResponse>("/university", {
    params: queryParams(1, 50),
  });
  const list = response.data?.data?.universities;
  return Array.isArray(list) ? list.filter((item) => item.isActive !== false) : [];
};

export const useUniversities = () => {
  return useQuery({
    queryKey: ["universities"],
    queryFn: getUniversities,
  });
};

export function universityInitials(name: string) {
  const parts = name
    .split(/\s+/)
    .filter((word) => word && !["of", "the", "and", "&"].includes(word.toLowerCase()));
  const letters = parts.map((word) => word[0]).join("").toUpperCase();
  return letters || name.slice(0, 3).toUpperCase();
}

export function hasUniversityLogo(logo?: string) {
  return Boolean(logo?.trim());
}
