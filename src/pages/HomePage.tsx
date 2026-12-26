import { Link as RouterLink } from "react-router-dom";
import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import Link from "@mui/material/Link";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import { getAllPosts, getAllTags } from "../lib/posts";
import { colors } from "../theme/colors";
import { formatDate } from "../utils/formatDate";

/**
 * Home page - Landing page with featured content using MUI
 */
export default function HomePage() {
  const allPosts = getAllPosts();
  const recentPosts = allPosts.slice(0, 3);
  const featuredTags = getAllTags().slice(0, 4);

  return (
    <Box>
      <Box
        sx={{
          background: `linear-gradient(120deg, ${colors.heroGradient.from} 0%, ${colors.heroGradient.to} 100%)`,
          color: "white",
          py: { xs: 4, md: 5 },
        }}
      >
        <Container maxWidth="lg">
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "1fr 300px" },
              gap: { xs: 3, md: 4 },
              alignItems: "center",
            }}
          >
            <Box>
              <Typography
                variant="overline"
                className="motion-enter"
                sx={{
                  display: "block",
                  mb: 0.75,
                  fontWeight: 700,
                  letterSpacing: "0.14em",
                  opacity: 0.8,
                }}
              >
                A PERSONAL BLOG BY NAVEEN
              </Typography>
              <Typography
                variant="h1"
                component="h1"
                className="motion-enter motion-enter--delay-1"
                sx={{ fontSize: { xs: "2rem", md: "2.5rem" }, mb: 1.25 }}
              >
                Exploring, understanding, writing.
              </Typography>
              <Typography
                variant="body1"
                className="motion-enter motion-enter--delay-2"
                sx={{ mb: 2.5, opacity: 0.9, maxWidth: 560 }}
              >
                Curious about the technology behind it all.
              </Typography>
              <Stack
                direction="row"
                spacing={1.25}
                className="motion-enter motion-enter--delay-3"
              >
                <Button
                  component={RouterLink}
                  to="/blog"
                  variant="contained"
                  sx={{
                    bgcolor: "white",
                    color: "primary.main",
                    "&:hover": { bgcolor: "grey.100" },
                  }}
                >
                  Read the blog
                </Button>
                <Button
                  component={RouterLink}
                  to="/about"
                  variant="outlined"
                  sx={{
                    borderColor: "rgba(255,255,255,0.6)",
                    color: "white",
                    "&:hover": {
                      borderColor: "white",
                      bgcolor: "rgba(255,255,255,0.1)",
                    },
                  }}
                >
                  About
                </Button>
              </Stack>
            </Box>

            <Box
              className="motion-enter motion-enter--delay-4"
              sx={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                minWidth: 0,
                minHeight: { md: 220 },
                p: { xs: 2, sm: 2.5 },
                border: "1px solid rgba(255,255,255,0.24)",
                borderRadius: 2,
                bgcolor: "rgba(255,255,255,0.1)",
              }}
            >
              <Typography
                variant="overline"
                sx={{ display: "block", opacity: 0.8, letterSpacing: "0.12em" }}
              >
                BLOG SNAPSHOT
              </Typography>
              <Stack
                direction="row"
                alignItems="baseline"
                spacing={1}
                sx={{ my: 1.5 }}
              >
                <Typography
                  component="p"
                  sx={{
                    color: "white",
                    fontSize: { xs: "2.5rem", md: "2.75rem" },
                    fontWeight: 700,
                    lineHeight: 1,
                  }}
                >
                  {allPosts.length}
                </Typography>
                <Typography variant="h5" sx={{ color: "white", fontWeight: 500 }}>
                  {allPosts.length === 1 ? "post" : "posts"}
                </Typography>
              </Stack>
              <Box>
                <Typography
                  variant="caption"
                  sx={{
                    display: "block",
                    mb: 0.75,
                    letterSpacing: "0.1em",
                    opacity: 0.75,
                  }}
                >
                  TOPICS
                </Typography>
                <Stack direction="row" flexWrap="wrap" gap={0.75}>
                  {featuredTags.map((tag) => (
                    <Chip
                      key={tag}
                      label={tag}
                      size="small"
                      sx={{
                        color: "white",
                        bgcolor: "rgba(255,255,255,0.14)",
                        border: "1px solid rgba(255,255,255,0.16)",
                      }}
                    />
                  ))}
                </Stack>
              </Box>
            </Box>
          </Box>
        </Container>
      </Box>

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
          {recentPosts.map((post) => (
            <Card
              key={post.slug}
              sx={{
                height: "100%",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <CardContent
                sx={{ flexGrow: 1, p: 2, "&:last-child": { pb: 2 } }}
              >
                <Stack
                  direction="row"
                  spacing={1}
                  alignItems="center"
                  sx={{ mb: 1, color: "text.secondary" }}
                >
                  <Typography
                    variant="body2"
                    component="time"
                    dateTime={post.date}
                  >
                    {formatDate(post.date)}
                  </Typography>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                    <AccessTimeIcon fontSize="small" />
                    <Typography variant="body2">
                      {post.readingTime} min read
                    </Typography>
                  </Box>
                </Stack>

                <Typography
                  variant="h4"
                  component="h3"
                  sx={{ mb: 1, fontWeight: 600 }}
                >
                  <Link
                    component={RouterLink}
                    to={`/blog/${post.slug}`}
                    underline="hover"
                    color="text.primary"
                    sx={{
                      "&:hover": {
                        color: "primary.main",
                      },
                    }}
                  >
                    {post.title}
                  </Link>
                </Typography>

                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mb: 1.5 }}
                >
                  {post.description}
                </Typography>

                <Stack
                  direction="row"
                  spacing={1}
                  flexWrap="wrap"
                  useFlexGap
                  sx={{ mb: 1.5 }}
                >
                  {post.tags.slice(0, 3).map((tag) => (
                    <Chip key={tag} label={tag} size="small" />
                  ))}
                </Stack>

                <Button
                  component={RouterLink}
                  to={`/blog/${post.slug}`}
                  size="small"
                  sx={{ px: 0, minWidth: 0 }}
                >
                  Read more →
                </Button>
              </CardContent>
            </Card>
          ))}
        </Box>
      </Container>
    </Box>
  );
}
