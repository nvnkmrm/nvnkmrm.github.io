import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Paper from "@mui/material/Paper";
import Skeleton from "@mui/material/Skeleton";

function ArticleSkeleton() {
  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 4 }, px: { xs: 1, sm: 2 } }}>
      <Box sx={{ maxWidth: 900, mx: "auto" }}>
        <Paper elevation={0} sx={{ p: { xs: 1.5, sm: 3 }, borderRadius: 2 }}>
          <Skeleton variant="text" width="65%" height={52} />
          <Skeleton variant="text" width="45%" />
          <Skeleton variant="text" width="90%" sx={{ mt: 2 }} />
          <Skeleton variant="text" width="100%" />
          <Skeleton variant="text" width="82%" />
          <Skeleton
            variant="rounded"
            height={240}
            sx={{ my: 3, borderRadius: 1 }}
          />
          <Skeleton variant="text" width="100%" />
          <Skeleton variant="text" width="92%" />
          <Skeleton variant="text" width="72%" />
        </Paper>
      </Box>
    </Container>
  );
}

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
}: {
  pathname: string;
}) {
  const isArticle = pathname.startsWith("/blog/") && pathname !== "/blog/";

  return (
    <Box role="status" aria-label="Loading page content" aria-live="polite">
      {isArticle ? (
        <ArticleSkeleton />
      ) : pathname === "/blog" ? (
        <BlogListSkeleton />
      ) : (
        <PageSkeleton />
      )}
    </Box>
  );
}
