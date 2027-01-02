import { Link as RouterLink } from "react-router-dom";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import type { BlogPostPreview } from "../types/blog";
import { formatDate } from "../utils/formatDate";

interface Props {
  post: BlogPostPreview;
  titleComponent?: "h2" | "h3";
  visibleTagCount?: number;
}

/**
 * Blog post card component for list views using MUI
 */
export default function PostCard({
  post,
  titleComponent = "h2",
  visibleTagCount,
}: Props) {
  const visibleTags =
    visibleTagCount === undefined
      ? post.tags
      : post.tags.slice(0, visibleTagCount);

  return (
    <Card
      component={RouterLink}
      to={`/blog/${post.slug}`}
      state={{ postPreview: post }}
      aria-label={post.title}
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        color: "inherit",
        textDecoration: "none",
        "&:hover .post-card-title": {
          color: "primary.main",
        },
        "&:focus-visible": {
          outline: "3px solid",
          outlineColor: "primary.main",
          outlineOffset: 2,
        },
      }}
    >
      <CardContent sx={{ flexGrow: 1, p: 2, "&:last-child": { pb: 2 } }}>
        <Typography
          variant="h4"
          component={titleComponent}
          className="post-card-title"
          sx={{ mb: 1, fontWeight: 600 }}
        >
          {post.title}
        </Typography>

        <Stack
          direction="row"
          spacing={1}
          alignItems="center"
          sx={{ mb: 1, color: "text.secondary" }}
        >
          <Typography variant="body2" component="time" dateTime={post.date}>
            {formatDate(post.date)}
          </Typography>
          <Typography variant="body2">•</Typography>
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
            <AccessTimeIcon fontSize="small" />
            <Typography variant="body2">{post.readingTime} min read</Typography>
          </Box>
        </Stack>

        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ mb: 1.5 }}
        >
          {post.description}
        </Typography>

        <Stack
          direction="row"
          spacing={1}
          flexWrap="wrap"
          useFlexGap
          sx={{ mb: 1.5 }}
        >
          {visibleTags.map((tag) => (
            <Chip key={tag} label={tag} size="small" />
          ))}
        </Stack>

      </CardContent>
    </Card>
  );
}
