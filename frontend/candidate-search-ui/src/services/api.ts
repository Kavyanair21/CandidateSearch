
const API_BASE_URL = "http://localhost:5157/api";

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  userId: number;
  fullName: string;
  email: string;
  tenantId: number;
  tenantName: string;
}

export async function loginUser(
  credentials: LoginRequest
): Promise<LoginResponse> {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(credentials),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Login failed");
  }

  return response.json();
}

export interface Candidate {
  id: number;
  fullName: string;
  email: string;
  age: number;
  gender: string;
  location: string;
  education: string;
  createdAt: string;
  lastLoginAt: string | null;
}

export interface CandidateSearchResponse {
  candidates: Candidate[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}


export interface CandidateFilters {
  search?: string;
  minAge?: number;
  maxAge?: number;
  genders?: string[];
  locations?: string[];
  educations?: string[];

  createdFrom?: string;
  createdTo?: string;
  lastLoginFrom?: string;
  lastLoginTo?: string;

  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortDirection?: string;
}


export async function searchCandidates(
  filters: CandidateFilters = {}
): Promise<CandidateSearchResponse> {
  const token = localStorage.getItem("token");

  const params = new URLSearchParams();

  if (filters.search) params.set("Search", filters.search);
  if (filters.minAge !== undefined)
    params.set("MinAge", String(filters.minAge));
  if (filters.maxAge !== undefined)
    params.set("MaxAge", String(filters.maxAge));

  filters.genders?.forEach(value => params.append("Genders", value));
  filters.locations?.forEach(value => params.append("Locations", value));
 if (filters.educations?.length) {
  params.set("Education", filters.educations.join(","));
}
  if (filters.createdFrom)
  params.set("CreatedFrom", filters.createdFrom);

if (filters.createdTo)
  params.set("CreatedTo", filters.createdTo);

if (filters.lastLoginFrom)
  params.set("LastLoginFrom", filters.lastLoginFrom);

if (filters.lastLoginTo)
  params.set("LastLoginTo", filters.lastLoginTo);
  params.set("Page", String(filters.page ?? 1));
  params.set("PageSize", String(filters.pageSize ?? 10));
  params.set("SortBy", filters.sortBy ?? "createdAt");
  params.set("SortDirection", filters.sortDirection ?? "desc");

  const response = await fetch(
    `${API_BASE_URL}/candidates/search?${params.toString()}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      }
    }
  );

  if (!response.ok) {
    throw new Error(`Candidate search failed: ${response.status}`);
  }

  return response.json();
}
