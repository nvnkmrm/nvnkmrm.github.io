import {
  memo,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useParams, Navigate } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import rehypeRaw from "rehype-raw";
import Container from "@mui/material/Container";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Divider from "@mui/material/Divider";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import PersonIcon from "@mui/icons-material/Person";
import { getPostBySlug } from "../lib/posts";
import { formatDate } from "../utils/formatDate";
import { extractMarkdownHeadings } from "../utils/markdownHeadings";
import TagList from "../components/TagList.tsx";
import CodeBlock from "../components/CodeBlock.tsx";
import PostTableOfContents from "../components/PostTableOfContents";
import type { BlogPost } from "../types/blog";
import type { MarkdownHeading } from "../utils/markdownHeadings";

type HeadingTag = "h1" | "h2" | "h3" | "h4" | "h5" | "h6";

const markdownHeadingSizes: Record<HeadingTag, { xs: string; sm: string }> = {
  h1: { xs: "1.5rem", sm: "1.75rem" },
  h2: { xs: "1.35rem", sm: "1.5rem" },
  h3: { xs: "1.2rem", sm: "1.3rem" },
  h4: { xs: "1.1rem", sm: "1.15rem" },
  h5: { xs: "1rem", sm: "1.05rem" },
  h6: { xs: "0.95rem", sm: "1rem" },
};

const MarkdownBody = memo(function MarkdownBody({
  content,
  headings,
}: {
  content: string;
  headings: MarkdownHeading[];
}) {
  const headingsByLine = new Map(
    headings.map((heading) => [heading.line, heading]),
  );
  const renderHeading = (component: HeadingTag) =>
    ({
      children,
      node,
    }: {
      children?: ReactNode;
      node?: { position?: { start?: { line?: number } } };
    }) => {
      const line = node?.position?.start?.line;
      const heading = line === undefined ? undefined : headingsByLine.get(line);

      return (
        <Typography
          variant={component}
          component={component}
          id={heading?.id}
          sx={{
            mt: 3,
            mb: 1.25,
            fontSize: markdownHeadingSizes[component],
            color: (theme) => {
              if (component === "h1") return theme.palette.primary.main;
              if (component === "h2") {
                return theme.palette.mode === "dark" ? "#90caf9" : "#1565c0";
              }
              return theme.palette.text.primary;
            },
            scrollMarginTop: "96px",
          }}
        >
          {children}
        </Typography>
      );
    };

  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      rehypePlugins={[rehypeHighlight, rehypeRaw]}
      components={{
        h1: renderHeading("h1"),
        h2: renderHeading("h2"),
        h3: renderHeading("h3"),
        h4: renderHeading("h4"),
        h5: renderHeading("h5"),
        h6: renderHeading("h6"),
        hr: () => (
          <Box
            component="hr"
            aria-hidden="true"
            sx={{
              position: "relative",
              overflow: "visible",
              height: "1px",
              my: 7,
              border: 0,
              background: (theme) =>
                `linear-gradient(90deg, transparent, ${theme.palette.divider} 20%, ${theme.palette.primary.main} 50%, ${theme.palette.divider} 80%, transparent)`,
              "&::after": {
                content: '""',
                position: "absolute",
                top: "50%",
                left: "50%",
                width: 8,
                height: 8,
                bgcolor: "background.paper",
                border: "1px solid",
                borderColor: "primary.main",
                transform: "translate(-50%, -50%) rotate(45deg)",
              },
            }}
          />
        ),
        code: ({ children, ...props }) => <code {...props}>{children}</code>,
        pre: CodeBlock,
      }}
    >
      {content}
    </ReactMarkdown>
  );
});

/**
 * Individual blog post page using MUI
 * Renders markdown content with syntax highlighting
 */
export default function BlogPostPage() {
  const { slug } = useParams<{ slug: string }>();

  if (!slug) {
    return <Navigate to="/blog" replace />;
  }

  const post = getPostBySlug(slug);

  if (!post) {
    return <Navigate to="/404" replace />;
  }

  return <BlogPostContent key={post.slug} post={post} />;
}

function BlogPostContent({ post }: { post: BlogPost }) {
  const headings = useMemo(
    () => extractMarkdownHeadings(post.content),
    [post.content],
  );
  const tocHeadings = useMemo(
    () => headings.filter((heading) => heading.level <= 2),
    [headings],
  );
  const [activeHeading, setActiveHeading] = useState(
    tocHeadings[0]?.id ?? "",
  );
  const [readingProgress, setReadingProgress] = useState(0);
  const articleRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (tocHeadings.length === 0 || typeof IntersectionObserver === "undefined") {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const activeEntry = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (first, second) =>
              first.boundingClientRect.top - second.boundingClientRect.top,
          )[0];

        if (activeEntry) {
          setActiveHeading(activeEntry.target.id);
        }
      },
      { rootMargin: "-96px 0px -70% 0px" },
    );

    tocHeadings.forEach(({ id }) => {
      const heading = document.getElementById(id);
      if (heading) {
        observer.observe(heading);
      }
    });

    return () => observer.disconnect();
  }, [tocHeadings]);

  useEffect(() => {
    const article = articleRef.current;
    if (!article) {
      return;
    }

    let animationFrame = 0;
    const updateProgress = () => {
      if (animationFrame) {
        cancelAnimationFrame(animationFrame);
      }

      animationFrame = requestAnimationFrame(() => {
        const articleTop = article.getBoundingClientRect().top + window.scrollY;
        const articleHeight = article.offsetHeight;
        const visibleArticleHeight = window.scrollY + window.innerHeight - articleTop;
        const progress =
          articleHeight === 0
            ? 0
            : Math.min(100, Math.max(0, (visibleArticleHeight / articleHeight) * 100));

        setReadingProgress(Math.round(progress));
        animationFrame = 0;
      });
    };

    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);
    updateProgress();

    return () => {
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
      if (animationFrame) {
        cancelAnimationFrame(animationFrame);
      }
    };
  }, []);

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
            "@media (prefers-reduced-motion: reduce)": {
              transition: "none",
            },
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
              <Box component="header" className="motion-enter" sx={{ mb: 3 }}>
                <Typography
                  variant="h3"
                  component="h1"
                  sx={{
                    mb: 1,
                    fontWeight: 700,
                    color: "primary.main",
                  }}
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
                  <Typography
                    variant="body2"
                    component="time"
                    dateTime={post.date}
                  >
                    {formatDate(post.date)}
                  </Typography>
                  <Typography variant="body2">•</Typography>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                    <AccessTimeIcon fontSize="small" />
                    <Typography variant="body2">
                      {post.readingTime} min read
                    </Typography>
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

              <Divider sx={{ my: 3 }} />

              <Box
                className="post-content"
                sx={{
                  minWidth: 0,
                  "& p": {
                    mb: 1.5,
                    lineHeight: 1.65,
                  },
                  "& img": {
                    display: "block",
                    width: "100%",
                    maxWidth: "100%",
                    height: "auto",
                    borderRadius: 1,
                    my: 3,
                  },
                  "& ul, & ol": {
                    mb: 1.5,
                    pl: 3,
                  },
                  "& code": {
                    fontSize: "0.9em",
                  },
                  "& a": {
                    color: "primary.main",
                    textDecoration: "none",
                    "&:hover": {
                      textDecoration: "underline",
                    },
                  },
                }}
              >
                <MarkdownBody content={post.content} headings={headings} />
              </Box>

              <Divider sx={{ my: 3 }} />

              <Box component="footer">
                <Stack
                  direction="row"
                  spacing={1}
                  alignItems="flex-start"
                  flexWrap="wrap"
                  useFlexGap
                >
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ fontWeight: 600 }}
                  >
                    Tags:
                  </Typography>
                  <TagList tags={post.tags} />
                </Stack>
              </Box>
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
