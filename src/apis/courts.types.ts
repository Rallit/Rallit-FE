export type CourtPlace = {
  kakaoPlaceId: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  distanceMeters: number | null;
  categoryName: string | null;
};

export type CourtSearchPage = {
  items: CourtPlace[];
  page: number;
  size: number;
  hasNext: boolean;
  totalElements: number;
};

export type CourtSearchParams = {
  keyword?: string;
  location?: {
    latitude: number;
    longitude: number;
  };
  page?: number;
  size?: number;
};

export type CourtRegisterRequest = {
  kakaoPlaceId: string;
  name: string;
  latitude: number;
  longitude: number;
};

export type CourtResponse = {
  courtId: number;
  kakaoPlaceId: string | null;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  areaCode: string | null;
  areaName: string | null;
};
