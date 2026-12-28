import Box from "@mui/material/Box";
import Divider from "@mui/material/Divider";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import PersonIcon from "@mui/icons-material/Person";
import TagList from "./TagList";
import BlogPostMarkdown from "./BlogPostMarkdown";
import { formatDate } from "../utils/formatDate";
import type { BlogPost } from "../types/blog";
import type { MarkdownHeading } from "../utils/markdownHeadings";

export default function BlogArticleBody({
  post,
  headings,
}: {
  post: BlogPost;
  headings: MarkdownHeading[];
}) {
  return (
    <>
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

      <Divider sx={{ my: 3 }} />

      <Box
        className="post-content"
        sx={{
          minWidth: 0,
          "& p": { mb: 1.5, lineHeight: 1.65 },
          "& img": {
            display: "block",
            width: "100%",
            maxWidth: "100%",
            height: "auto",
            borderRadius: 1,
            my: 3,
          },
          "& ul, & ol": { mb: 1.5, pl: 3 },
          "& code": { fontSize: "0.9em" },
          "& :not(pre) > code": {
            px: 0.5,
            py: 0.15,
            border: "1px solid",
            borderColor: "divider",
            borderRadius: 0.75,
            bgcolor: "action.hover",
            color: "text.primary",
            fontFamily: "var(--font-mono)",
            fontSize: "0.875em",
          },
          "& a": {
            color: "primary.main",
            textDecoration: "none",
            "&:hover": { textDecoration: "underline" },
          },
        }}
      >
        <BlogPostMarkdown content={post.content} headings={headings} />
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
    </>
  );
}
