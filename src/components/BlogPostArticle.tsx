import { useMemo } from "react";
import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Paper from "@mui/material/Paper";
import PostTableOfContents from "./PostTableOfContents";
import BlogArticleBody from "./BlogArticleBody";
import { extractMarkdownHeadings } from "../utils/markdownHeadings";
import { useBlogPostReadingState } from "../hooks/useBlogPostReadingState";
import type { BlogPost } from "../types/blog";

export default function BlogPostArticle({ post }: { post: BlogPost }) {
  const headings = useMemo(
    () => extractMarkdownHeadings(post.content),
    [post.content],
  );
  const tocHeadings = useMemo(
    () => headings.filter((heading) => heading.level <= 2),
    [headings],
  );
  const { activeHeading, setActiveHeading, readingProgress, articleRef } =
    useBlogPostReadingState(tocHeadings);

  return (
    <Container
      maxWidth="lg"
      sx={{ py: { xs: 3, md: 4 }, px: { xs: 1, sm: 2 } }}
    >
      <Box
        role="progressbar"
        aria-label="Article reading progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={readingProgress}
        sx={{
          position: "fixed",
          top: 0,
          left: 0,
          zIndex: (theme) => theme.zIndex.appBar + 1,
          width: "100%",
          height: 3,
          pointerEvents: "none",
        }}
      >
        <Box
          sx={{
            width: `${readingProgress}%`,
            height: "100%",
            bgcolor: "primary.main",
            transition: "width 120ms linear",
            "@media (prefers-reduced-motion: reduce)": { transition: "none" },
          }}
        />
      </Box>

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
          <PostTableOfContents
            headings={tocHeadings}
            activeHeading={activeHeading}
            onHeadingSelect={setActiveHeading}
            variant="mobile"
          />
          <Paper
            elevation={0}
            sx={{
              width: "100%",
              maxWidth: 900,
              p: { xs: 1.5, sm: 3 },
              borderRadius: 2,
            }}
          >
            <Box component="article" ref={articleRef}>
              <BlogArticleBody post={post} headings={headings} />
            </Box>
          </Paper>
        </Box>

        <PostTableOfContents
          headings={tocHeadings}
          activeHeading={activeHeading}
          onHeadingSelect={setActiveHeading}
          variant="desktop"
        />
      </Box>
    </Container>
  );
}
