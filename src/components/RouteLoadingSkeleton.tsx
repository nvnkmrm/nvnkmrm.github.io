import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Paper from "@mui/material/Paper";
import Skeleton from "@mui/material/Skeleton";
import BlogPostRouteSkeleton from "./BlogPostRouteSkeleton";
import type { BlogPostPreview } from "../types/blog";

function BlogListSkeleton() {
  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 4 } }}>
      <Skeleton variant="text" width={180} height={48} sx={{ mb: 2 }} />
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" },
          gap: 2,
        }}
      >
        {Array.from({ length: 6 }, (_, index) => (
          <Paper key={index} elevation={0} sx={{ p: 2 }}>
            <Skeleton variant="text" width="80%" height={38} />
            <Skeleton variant="text" width="45%" />
            <Skeleton variant="text" width="100%" sx={{ mt: 1 }} />
            <Skeleton variant="text" width="90%" />
            <Skeleton variant="text" width="60%" />
          </Paper>
        ))}
      </Box>
    </Container>
  );
}

function PageSkeleton() {
  return (
    <Container maxWidth="md" sx={{ py: { xs: 3, md: 4 } }}>
      <Skeleton variant="text" width={220} height={52} sx={{ mb: 2 }} />
      <Skeleton variant="text" width="100%" />
      <Skeleton variant="text" width="95%" />
      <Skeleton variant="text" width="88%" />
      <Skeleton variant="text" width="100%" sx={{ mt: 2 }} />
      <Skeleton variant="text" width="72%" />
    </Container>
  );
}

export default function RouteLoadingSkeleton({
  pathname,
  postPreview,
}: {
  pathname: string;
  postPreview?: BlogPostPreview;
}) {
  const isArticle = pathname.startsWith("/blog/") && pathname !== "/blog/";

  return (
    <Box role="status" aria-label="Loading page content" aria-live="polite">
      {isArticle ? (
        <BlogPostRouteSkeleton postPreview={postPreview} />
      ) : pathname === "/blog" ? (
        <BlogListSkeleton />
      ) : (
        <PageSkeleton />
      )}
    </Box>
  );
}
