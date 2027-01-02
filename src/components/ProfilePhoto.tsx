import Avatar from "@mui/material/Avatar";
import ImageWithSkeleton from "./ImageWithSkeleton";

interface Props {
  src: string;
  alt: string;
  size?: number;
}

export default function ProfilePhoto({ src, alt, size = 116 }: Props) {
  return (
    <ImageWithSkeleton
      src={src}
      alt={alt}
      loading="eager"
      skeletonVariant="circular"
      containerSx={{
        position: "relative",
        width: size,
        height: size,
        flexShrink: 0,
        overflow: "hidden",
        border: "3px solid rgba(255,255,255,0.8)",
        borderRadius: "50%",
        boxShadow: "0 4px 16px rgba(0,0,0,0.18)",
      }}
      imageStyle={{
        objectFit: "cover",
        objectPosition: "center 38%",
      }}
      fallback={
        <Avatar
          aria-label={alt}
          sx={{
            width: "100%",
            height: "100%",
            bgcolor: "rgba(255,255,255,0.18)",
            color: "white",
            fontSize: "1.5rem",
            fontWeight: 700,
          }}
        >
          NK
        </Avatar>
      }
    />
  );
}
