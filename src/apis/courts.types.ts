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
