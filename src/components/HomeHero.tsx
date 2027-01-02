import { Link as RouterLink } from "react-router-dom";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { colors } from "../theme/colors";
import BlogSnapshot from "./BlogSnapshot";

interface Props {
  postCount: number;
  featuredTags: string[];
}

function HeroIntro() {
  return (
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
            color: colors.light.primary.main,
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
  );
}

export default function HomeHero({ postCount, featuredTags }: Props) {
  return (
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
          <HeroIntro />
          <BlogSnapshot postCount={postCount} featuredTags={featuredTags} />
        </Box>
      </Container>
    </Box>
  );
}
