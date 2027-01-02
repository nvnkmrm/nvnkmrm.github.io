import Box from "@mui/material/Box";
import Divider from "@mui/material/Divider";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import TagList from "./TagList";
import BlogPostMarkdown from "./BlogPostMarkdown";
import BlogPostHeader from "./BlogPostHeader";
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
      <BlogPostHeader post={post} />

      <Divider sx={{ my: 3 }} />

      <Box
        className="post-content"
        sx={{
          minWidth: 0,
          "& p": { mb: 1.5, lineHeight: 1.65 },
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
