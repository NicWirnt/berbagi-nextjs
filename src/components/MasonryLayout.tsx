"use client";
import Masonry from "react-masonry-css";
import { PinCard } from "./pin-card";
import { PinCardProps } from "@/types/pin";

const breakpointObj = {
  default: 4,
  3000: 6,
  2000: 5,
  1200: 3,
  1000: 2,
  500: 1,
};

const MasonryLayout = ({
  pins,
  currentUserId,
}: {
  pins: PinCardProps[];
  currentUserId?: string;
}) => {
  return (
    <Masonry
      breakpointCols={breakpointObj}
      className="masonry-grid animate-masonry"
      columnClassName="masonry-grid_column"
    >
      {pins?.map((pin) => (
        <PinCard key={pin.id} pin={pin} currentUserId={currentUserId} />
      ))}
    </Masonry>
  );
};

export default MasonryLayout;
