import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

interface Props {
  postCount: number;
  featuredTags: string[];
}

export default function BlogSnapshot({ postCount, featuredTags }: Props) {
  return (
    <Box
      className="motion-enter motion-enter--delay-4"
      sx={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        minWidth: 0,
        minHeight: { md: 220 },
        p: { xs: 2, sm: 2.5 },
        border: "1px solid rgba(255,255,255,0.24)",
        borderRadius: 2,
        bgcolor: "rgba(255,255,255,0.1)",
      }}
    >
      <Typography
        variant="overline"
        sx={{ display: "block", opacity: 0.8, letterSpacing: "0.12em" }}
      >
        BLOG SNAPSHOT
      </Typography>
      <Stack direction="row" alignItems="baseline" spacing={1} sx={{ my: 1.5 }}>
        <Typography
          component="p"
          sx={{
            color: "white",
            fontSize: { xs: "2.5rem", md: "2.75rem" },
            fontWeight: 700,
            lineHeight: 1,
          }}
        >
          {postCount}
        </Typography>
        <Typography variant="h5" sx={{ color: "white", fontWeight: 500 }}>
          {postCount === 1 ? "post" : "posts"}
        </Typography>
      </Stack>
      <Box>
        <Typography
          variant="caption"
          sx={{
            display: "block",
            mb: 0.75,
            letterSpacing: "0.1em",
            opacity: 0.75,
          }}
        >
          TOPICS
        </Typography>
        <Stack direction="row" flexWrap="wrap" gap={0.75}>
          {featuredTags.map((tag) => (
            <Chip
              key={tag}
              label={tag}
              size="small"
              sx={{
                color: "white",
                bgcolor: "rgba(255,255,255,0.14)",
                border: "1px solid rgba(255,255,255,0.16)",
              }}
            />
          ))}
        </Stack>
      </Box>
    </Box>
  );
}
