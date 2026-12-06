export type Page = {
  id: number;
  photos: Photo[];
  backgroundColor?: string;
};

export type Photo = {
  id: string;
  url: string;
};
