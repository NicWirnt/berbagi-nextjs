export type PinCardProps = {
  id: string;
  title: string;
  about: string | null;
  destination: string | null;
  imageUrl: string;
  category?: { slug: string; name: string | null } | null;
  saves: { userId: string; pinId: string }[];
  user?: { id: string; name: string | null; image: string | null } | null;
};
