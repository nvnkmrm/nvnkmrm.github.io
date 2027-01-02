import { memo, type ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import rehypeRaw from "rehype-raw";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import CodeBlock from "./CodeBlock";
import markdownTableComponents from "./MarkdownTable";
import type { MarkdownHeading } from "../utils/markdownHeadings";
import { resolveBlogPostLink } from "../utils/blogLinks";

type HeadingTag = "h1" | "h2" | "h3" | "h4" | "h5" | "h6";

const headingSizes: Record<HeadingTag, { xs: string; sm: string }> = {
  h1: { xs: "1.5rem", sm: "1.75rem" },
  h2: { xs: "1.35rem", sm: "1.5rem" },
  h3: { xs: "1.2rem", sm: "1.3rem" },
  h4: { xs: "1.1rem", sm: "1.15rem" },
  h5: { xs: "1rem", sm: "1.05rem" },
  h6: { xs: "0.95rem", sm: "1rem" },
};

const BlogPostMarkdown = memo(function BlogPostMarkdown({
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
            fontSize: headingSizes[component],
            color: (theme) => {
              if (component === "h1") return theme.palette.primary.main;
              if (component === "h2") {
                return theme.palette.mode === "dark" ? "#90caf9" : "#1565c0";
              }
              if (component === "h3") return theme.palette.secondary.main;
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
        img: ({ src, alt, title, width, height }) => (
          <img
            src={src}
            alt={alt ?? ""}
            title={title}
            width={width}
            height={height}
            loading="lazy"
            decoding="async"
          />
        ),
        a: ({ href, children, ...props }) => (
          <a {...props} href={resolveBlogPostLink(href)}>
            {children}
          </a>
        ),
        hr: () => (
          <Box
            component="hr"
            aria-hidden="true"
            sx={{
              position: "relative",
              overflow: "visible",
              height: "1px",
              my: 5.5,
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
        ...markdownTableComponents,
        code: ({ children, ...props }) => <code {...props}>{children}</code>,
        pre: CodeBlock,
      }}
    >
      {content}
    </ReactMarkdown>
  );
});

export default BlogPostMarkdown;
