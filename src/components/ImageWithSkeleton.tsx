import { useState, type CSSProperties, type ReactNode } from "react";
import Box from "@mui/material/Box";
import Skeleton from "@mui/material/Skeleton";
import type { SxProps, Theme } from "@mui/material/styles";

type ImageStatus = "loading" | "loaded" | "failed";

interface Props {
  src?: string;
  alt?: string;
  title?: string;
  width?: number | string;
  height?: number | string;
  loading?: "eager" | "lazy";
  skeletonVariant: "circular" | "rectangular";
  containerSx: SxProps<Theme>;
  imageStyle: CSSProperties;
  fallback?: ReactNode;
}

function mergeSx(base: SxProps<Theme>, override: SxProps<Theme>) {
  return [
    base,
    ...(Array.isArray(override) ? override : [override]),
  ] as SxProps<Theme>;
}

export default function ImageWithSkeleton({
  src,
  alt = "",
  title,
  width,
  height,
  loading = "lazy",
  skeletonVariant,
  containerSx,
  imageStyle,
  fallback,
}: Props) {
  const [imageState, setImageState] = useState<{
    src?: string;
    status: ImageStatus;
  }>({ src, status: src ? "loading" : "failed" });
  const stateMatchesSrc = imageState.src === src;
  const loaded = stateMatchesSrc && imageState.status === "loaded";
  const failed = stateMatchesSrc && imageState.status === "failed";
  const isLoading = !loaded && !failed;

  return (
    <Box
      component="span"
      sx={mergeSx({ position: "relative", overflow: "hidden" }, containerSx)}
    >
      {isLoading && (
        <Skeleton
          aria-hidden="true"
          variant={skeletonVariant}
          width="100%"
          height="100%"
          animation="wave"
          sx={{ position: "absolute", inset: 0 }}
        />
      )}
      {failed ? (
        <Box
          role="img"
          aria-label={alt ? `Unable to load image: ${alt}` : "Image unavailable"}
          sx={{
            position: "absolute",
            inset: 0,
            display: "grid",
            placeItems: "center",
            p: 2,
            bgcolor: "action.hover",
            color: "text.secondary",
            textAlign: "center",
          }}
        >
          {fallback ?? (alt ? `Unable to load image: ${alt}` : "Image unavailable")}
        </Box>
      ) : (
        src && (
          <img
            src={src}
            alt={alt}
            title={title}
            width={width}
            height={height}
            loading={loading}
            decoding="async"
            onLoad={() => setImageState({ src, status: "loaded" })}
            onError={() => setImageState({ src, status: "failed" })}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              opacity: loaded ? 1 : 0,
              transition: "opacity 180ms ease",
              ...imageStyle,
            }}
          />
        )
      )}
    </Box>
  );
}
