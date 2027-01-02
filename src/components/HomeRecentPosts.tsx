import { Link as RouterLink } from "react-router-dom";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import type { BlogPostPreview } from "../types/blog";
import PostCard from "./PostCard";

export default function HomeRecentPosts({
  posts,
}: {
  posts: BlogPostPreview[];
}) {
  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 4 } }}>
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        sx={{ mb: 2 }}
      >
        <Box>
          <Typography variant="overline" color="text.secondary">
            RECENTLY PUBLISHED
          </Typography>
          <Typography variant="h2" component="h2">
            Latest posts
          </Typography>
        </Box>
        <Button component={RouterLink} to="/blog" size="small">
          All posts →
        </Button>
      </Stack>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" },
          gap: 2,
        }}
      >
        {posts.map((post) => (
          <PostCard
            key={post.slug}
            post={post}
            titleComponent="h3"
            visibleTagCount={3}
          />
        ))}
      </Box>
    </Container>
  );
}
