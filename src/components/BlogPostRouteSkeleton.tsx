import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Divider from "@mui/material/Divider";
import Paper from "@mui/material/Paper";
import Skeleton from "@mui/material/Skeleton";
import Typography from "@mui/material/Typography";
import BlogPostHeader from "./BlogPostHeader";
import type { BlogPostPreview } from "../types/blog";

function HeaderSkeleton() {
  return (
    <Box component="header" sx={{ mb: 3 }}>
      <Skeleton variant="text" width="65%" height={54} />
      <Skeleton variant="text" width="48%" height={32} sx={{ mb: 2 }} />
      <Skeleton variant="text" width="100%" height={32} />
      <Skeleton variant="text" width="72%" height={32} sx={{ mb: 2 }} />
      <Box sx={{ display: "flex", gap: 1 }}>
        <Skeleton variant="rounded" width={72} height={32} />
        <Skeleton variant="rounded" width={88} height={32} />
        <Skeleton variant="rounded" width={64} height={32} />
      </Box>
    </Box>
  );
}

function ArticleContentSkeleton() {
  return (
    <Box aria-hidden="true">
      <Skeleton variant="text" width="100%" height={30} />
      <Skeleton variant="text" width="92%" height={30} />
      <Skeleton variant="text" width="75%" height={30} sx={{ mb: 3 }} />
      <Skeleton variant="text" width="46%" height={44} />
      <Skeleton variant="text" width="100%" height={30} />
      <Skeleton variant="text" width="88%" height={30} sx={{ mb: 3 }} />
      <Skeleton variant="rounded" height={220} sx={{ mb: 3 }} />
      <Skeleton variant="text" width="100%" height={30} />
      <Skeleton variant="text" width="82%" height={30} />
    </Box>
  );
}

function TableOfContentsSkeleton() {
  return (
    <>
      <Typography
        variant="overline"
        color="text.secondary"
        sx={{ display: "block", mb: 1, fontWeight: 700 }}
      >
        IN THIS ARTICLE
      </Typography>
      <Box aria-hidden="true" sx={{ display: "grid", gap: 1.25 }}>
        {Array.from({ length: 9 }, (_, index) => (
          <Skeleton
            key={index}
            variant="text"
            width={`${76 + ((index * 17) % 24)}%`}
            height={30}
          />
        ))}
      </Box>
    </>
  );
}

export default function BlogPostRouteSkeleton({
  postPreview,
}: {
  postPreview?: BlogPostPreview;
}) {
  return (
    <Container
      maxWidth="lg"
      sx={{ py: { xs: 3, md: 4 }, px: { xs: 1, sm: 2 } }}
    >
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", lg: "minmax(0, 900px) 220px" },
          justifyContent: "center",
          alignItems: "start",
          gap: { xs: 2, lg: 3 },
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Paper
            elevation={0}
            sx={{
              display: { xs: "block", lg: "none" },
              p: 2,
              mb: 2,
              border: "1px solid",
              borderColor: "divider",
            }}
            aria-hidden="true"
          >
            <Skeleton variant="text" width={120} height={28} />
          </Paper>
          <Paper
            elevation={0}
            sx={{
              width: "100%",
              maxWidth: 900,
              p: { xs: 1.5, sm: 3 },
              borderRadius: 2,
            }}
          >
            {postPreview ? (
              <BlogPostHeader post={postPreview} />
            ) : (
              <HeaderSkeleton />
            )}
            <Divider sx={{ my: 3 }} />
            <ArticleContentSkeleton />
          </Paper>
        </Box>
        <Box
          component="nav"
          aria-label="Table of contents loading"
          sx={{
            display: { xs: "none", lg: "block" },
            position: "sticky",
            top: 120,
            alignSelf: "start",
            pl: 2,
            borderLeft: "1px solid",
            borderColor: "divider",
          }}
        >
          <TableOfContentsSkeleton />
        </Box>
      </Box>
    </Container>
  );
}
