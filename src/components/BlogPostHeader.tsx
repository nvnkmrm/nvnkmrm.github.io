import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import PersonIcon from "@mui/icons-material/Person";
import TagList from "./TagList";
import { formatDate } from "../utils/formatDate";
import type { BlogPostPreview } from "../types/blog";

export default function BlogPostHeader({ post }: { post: BlogPostPreview }) {
  return (
    <Box component="header" className="motion-enter" sx={{ mb: 3 }}>
      <Typography
        variant="h3"
        component="h1"
        sx={{ mb: 1, fontWeight: 700, color: "primary.main" }}
      >
        {post.title}
      </Typography>

      <Stack
        direction="row"
        spacing={1.5}
        flexWrap="wrap"
        useFlexGap
        sx={{ mb: 2, color: "text.secondary" }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
          <PersonIcon fontSize="small" />
          <Typography variant="body2">By {post.author}</Typography>
        </Box>
        <Typography variant="body2">•</Typography>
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
        variant="body1"
        color="text.secondary"
        sx={{ mb: 2, fontWeight: 400 }}
      >
        {post.description}
      </Typography>

      <TagList tags={post.tags} />
    </Box>
  );
}
