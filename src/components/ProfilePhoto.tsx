import { useState } from "react";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Skeleton from "@mui/material/Skeleton";

interface Props {
  src: string;
  alt: string;
  size?: number;
}

export default function ProfilePhoto({ src, alt, size = 116 }: Props) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  return (
    <Box
      sx={{
        position: "relative",
        width: size,
        height: size,
        flexShrink: 0,
        overflow: "hidden",
        border: "3px solid rgba(255,255,255,0.8)",
        borderRadius: "50%",
        boxShadow: "0 4px 16px rgba(0,0,0,0.18)",
      }}
    >
      {!loaded && !failed && (
        <Skeleton
          variant="circular"
          width="100%"
          height="100%"
          animation="wave"
        />
      )}
      {failed ? (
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
      ) : (
        <Box
          component="img"
          src={src}
          alt={alt}
          loading="eager"
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          sx={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "center 38%",
            opacity: loaded ? 1 : 0,
            transition: "opacity 180ms ease",
          }}
        />
      )}
    </Box>
  );
}
