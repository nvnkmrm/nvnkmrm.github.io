import { Link as RouterLink } from "react-router-dom";
import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Chip from "@mui/material/Chip";
import { getAllPosts } from "../lib/posts";
import PostCard from "../components/PostCard";

/**
 * Blog list page - Shows all blog posts using MUI
 */
export default function BlogListPage() {
  const posts = getAllPosts();

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 4 } }}>
      <Box sx={{ mb: 3 }}>
        <Typography variant="overline" color="text.secondary">
          THE BLOG
        </Typography>
        <Stack
          direction="row"
          spacing={1.5}
          alignItems="center"
          flexWrap="wrap"
          useFlexGap
        >
          <Typography variant="h2" component="h1">
            All posts
          </Typography>
          <Chip
            label={`${posts.length} posts`}
            size="small"
            variant="outlined"
          />
        </Stack>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          My understanding of software, the web, and what I&apos;m learning.
        </Typography>
      </Box>

      {posts.length === 0 ? (
        <Box
          sx={{
            textAlign: "center",
            py: 6,
          }}
        >
          <Typography variant="h5" color="text.secondary" paragraph>
            No blog posts yet. Check back soon!
          </Typography>
          <Button
            component={RouterLink}
            to="/"
            variant="contained"
          >
            Back home
          </Button>
        </Box>
      ) : (
        <Stack spacing={2}>
          {posts.map((post) => (
            <PostCard key={post.slug} post={post} />
          ))}
        </Stack>
      )}
    </Container>
  );
}
