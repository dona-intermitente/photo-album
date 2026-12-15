import type { AlbumCoverData, CoverTypographyStyle } from "@/types/photo-album";

export const MIN_VIEWPORT_WIDTH = 768;

export const SITE_LINKS = {
  github: "https://github.com/dona-intermitente/photo-album",
  behance: "https://www.behance.net/sindidaconceicao",
} as const;

export const MAX_FILES = 4;

export const ACCEPTED_FILE_TYPES = {
  "image/*": [".png", ".jpg", ".jpeg"],
};

export const DEFAULT_ALBUM_COVER: AlbumCoverData = {
  title: "Nuestro Álbum",
  subtitle: "Momentos para recordar",
  typographyStyle: "typewriter",
};

export const COVER_TYPOGRAPHY_OPTIONS: Record<
  CoverTypographyStyle,
  { label: string; className: string }
> = {
  typewriter: { label: "Máquina de escribir", className: "font-heading" },
  serif: { label: "Editorial (Serif)", className: "font-serif" },
  handwriting: { label: "Manuscrita", className: "font-handwriting" },
  sans: { label: "Moderna (Sans)", className: "font-sans" },
  mono: { label: "Monoespaciada", className: "font-mono" },
};
