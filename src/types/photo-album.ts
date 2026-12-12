export type CoverTypographyStyle = "typewriter" | "serif" | "handwriting" | "sans" | "mono";

export type AlbumCoverData = {
  title: string;
  subtitle: string;
  photo?: Photo;
  typographyStyle: CoverTypographyStyle;
  typographyColor?: string;
};

export type Page = {
  id: number;
  photos: Photo[];
  backgroundColor?: string;
  isCover?: boolean;
  cover?: AlbumCoverData;
};

export type Photo = {
  id: string;
  url: string;
};
