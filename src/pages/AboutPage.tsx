import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import Container from "@mui/material/Container";
import Link from "@mui/material/Link";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import ArrowOutwardIcon from "@mui/icons-material/ArrowOutward";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import WorkOutlineIcon from "@mui/icons-material/WorkOutline";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { Link as RouterLink } from "react-router-dom";
import ProfilePhoto from "../components/ProfilePhoto";
import { colors } from "../theme/colors";
import profilePhoto from "../assets/naveen-kumar-profile.jpg";

const platforms = ["Web", "Mobile", "Desktop"];
const technologies = [
  "C#/.NET",
  "Python",
  "Java",
  "Spring",
  "React",
  "TypeScript",
  "AWS",
  "Azure",
];

/**
 * About page with a profile header and biography.
 */
export default function AboutPage() {
  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 5 } }}>
      <Box
        component="header"
        className="motion-enter"
        sx={{
          overflow: "hidden",
          color: "#fff",
          borderRadius: 3,
          background: `linear-gradient(120deg, ${colors.heroGradient.from} 0%, ${colors.heroGradient.to} 100%)`,
        }}
      >
        <Stack
          justifyContent="center"
          sx={{
            p: { xs: 3, sm: 4, md: 5 },
            minHeight: { md: 310 },
          }}
        >
          <Stack
            direction={{ xs: "column", md: "row" }}
            spacing={{ xs: 2, sm: 3 }}
            alignItems={{ xs: "flex-start", md: "center" }}
          >
            <ProfilePhoto src={profilePhoto} alt="Naveen Kumar" size={192} />
            <Box>
              <Typography
                variant="overline"
                sx={{
                  mb: 1.25,
                  fontWeight: 700,
                  letterSpacing: "0.16em",
                  opacity: 0.8,
                }}
              >
                ABOUT / NAVEEN KUMAR
              </Typography>
              <Typography
                variant="h1"
                component="h1"
                sx={{
                  mb: 2,
                  fontSize: { xs: "2.75rem", sm: "3.5rem", md: "4rem" },
                  letterSpacing: "-0.045em",
                }}
              >
                Naveen Kumar
              </Typography>
              <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={{ xs: 1, sm: 2.5 }}
                alignItems={{ xs: "flex-start", sm: "center" }}
                sx={{ color: "rgba(255,255,255,0.9)" }}
              >
                <Stack direction="row" spacing={0.75} alignItems="center">
                  <WorkOutlineIcon fontSize="small" />
                  <Typography variant="body1">
                    Application Developer, Thoughtworks
                  </Typography>
                </Stack>
                <Stack direction="row" spacing={0.75} alignItems="center">
                  <LocationOnIcon fontSize="small" />
                  <Typography variant="body1">Chennai, India</Typography>
                </Stack>
              </Stack>
            </Box>
          </Stack>
        </Stack>

      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "1.35fr 0.65fr" },
          gap: { xs: 2, md: 3 },
          mt: { xs: 2, md: 3 },
        }}
      >
        <Stack
          component="main"
          spacing={0}
          sx={{
            p: { xs: 2.5, sm: 3.5, md: 4 },
            bgcolor: "background.paper",
            border: "1px solid",
            borderColor: "divider",
            borderRadius: 2,
          }}
        >
          <Box component="section" sx={{ pb: 3 }}>
            <Typography
              variant="overline"
              color="primary.main"
              sx={{ fontWeight: 700, letterSpacing: "0.13em" }}
            >
              WHAT I DO
            </Typography>
            <Typography component="p" sx={{ mt: 1, color: "text.primary", lineHeight: 1.8 }}>
              I’ve spent over eight years building applications for web, mobile,
              and desktop. My backend work includes Web APIs and scalable systems
              that use microservices and event-driven architectures. I’ve also
              contributed to improving application performance.
            </Typography>
          </Box>

          <Box
            component="section"
            sx={{ pt: 3, borderTop: "1px solid", borderColor: "divider" }}
          >
            <Typography
              variant="overline"
              color="primary.main"
              sx={{ fontWeight: 700, letterSpacing: "0.13em" }}
            >
              HOW I WORK
            </Typography>
            <Typography component="p" sx={{ mt: 1, color: "text.primary", lineHeight: 1.8 }}>
              I care about writing code that stays clear and maintainable as a
              project grows. I use Clean Architecture principles to improve
              system design, and I enjoy refactoring code when it makes a system
              easier to work with.
            </Typography>
          </Box>
        </Stack>

        <Stack spacing={{ xs: 2, md: 3 }}>
          <Paper
            component="aside"
            elevation={0}
            sx={{
              p: { xs: 2.5, sm: 3.5, md: 3 },
              bgcolor: "background.paper",
              border: "1px solid",
              borderColor: "divider",
              borderRadius: 2,
            }}
          >
            <Typography
              variant="overline"
              color="primary.main"
              sx={{ fontWeight: 700, letterSpacing: "0.13em" }}
            >
              WHAT I WORK WITH
            </Typography>
            <Typography variant="h2" component="h2" sx={{ mt: 1, mb: 2 }}>
              Tools &amp; technologies
            </Typography>
            <Stack direction="row" flexWrap="wrap" gap={0.9}>
              {technologies.map((technology) => (
                <Chip
                  key={technology}
                  label={technology}
                  variant="outlined"
                  size="small"
                />
              ))}
            </Stack>
          </Paper>

          <Paper
            component="section"
            elevation={0}
            sx={{
              p: { xs: 2.5, sm: 3.5, md: 3 },
              bgcolor: "background.paper",
              border: "1px solid",
              borderColor: "divider",
              borderRadius: 2,
            }}
          >
            <Typography
              variant="overline"
              color="primary.main"
              sx={{ fontWeight: 700, letterSpacing: "0.13em" }}
            >
              EXPERIENCE
            </Typography>
            <Stack
              direction="row"
              alignItems="baseline"
              spacing={1.5}
              sx={{ mt: 1 }}
            >
              <Typography
                component="p"
                sx={{
                  fontSize: { xs: "3.5rem", md: "4rem" },
                  fontWeight: 700,
                  lineHeight: 0.95,
                  letterSpacing: "-0.07em",
                }}
              >
                8+
              </Typography>
              <Typography variant="body2" color="text.secondary">
                years building software
              </Typography>
            </Stack>
            <Stack direction="row" flexWrap="wrap" gap={0.75} sx={{ mt: 2 }}>
              {platforms.map((platform) => (
                <Chip
                  key={platform}
                  label={platform}
                  size="small"
                  variant="outlined"
                />
              ))}
            </Stack>
          </Paper>
        </Stack>
      </Box>

      <Box
        component="section"
        sx={{
          mt: { xs: 2, md: 3 },
          p: { xs: 2.5, sm: 3.5, md: 4 },
          bgcolor: "action.hover",
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 2,
        }}
      >
        <Stack
          direction={{ xs: "column", sm: "row" }}
          justifyContent="space-between"
          alignItems={{ xs: "flex-start", sm: "flex-end" }}
          spacing={1}
          sx={{ mb: 2.5 }}
        >
          <Typography
            variant="overline"
            color="primary.main"
            sx={{ fontWeight: 700, letterSpacing: "0.13em" }}
          >
            SHARING WHAT I LEARN
          </Typography>
          <Typography variant="h2" component="h2">
            Sharing what I learn
          </Typography>
        </Stack>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
            gap: 1.5,
          }}
        >
          <Paper
            component="article"
            elevation={0}
            sx={{
              p: { xs: 2, sm: 2.5 },
              border: "1px solid",
              borderColor: "divider",
              borderRadius: 2,
            }}
          >
            <Typography
              variant="overline"
              color="text.secondary"
              sx={{ fontWeight: 700, letterSpacing: "0.12em" }}
            >
              WITH MY TEAM
            </Typography>
            <Typography sx={{ mt: 1, color: "text.primary", lineHeight: 1.8 }}>
              I value opportunities to share what I learn with my team through
              technical discussions and learning sessions. I also enjoy
              building command-line tools that help reduce repetitive work.
            </Typography>
          </Paper>

          <Paper
            component="article"
            elevation={0}
            sx={{
              p: { xs: 2, sm: 2.5 },
              border: "1px solid",
              borderColor: "divider",
              borderTop: "3px solid",
              borderTopColor: "primary.main",
              borderRadius: 2,
              background: (theme) =>
                `linear-gradient(145deg, ${theme.palette.background.paper} 0%, ${theme.palette.action.hover} 100%)`,
            }}
          >
            <Typography
              variant="overline"
              color="primary.main"
              sx={{ fontWeight: 700, letterSpacing: "0.12em" }}
            >
              ON THIS BLOG
            </Typography>
            <Typography sx={{ mt: 1, mb: 2, color: "text.primary", lineHeight: 1.8 }}>
              I use this blog to reflect on what I’m learning. Writing about a
              subject helps me strengthen my understanding and explore it in
              greater depth.
            </Typography>
            <Link
              component={RouterLink}
              to="/blog"
              underline="none"
              sx={{
                display: "inline-flex",
                alignItems: "center",
                gap: 0.75,
                fontWeight: 700,
                "&:hover": { textDecoration: "underline" },
              }}
            >
              Explore the blog
              <ArrowForwardIcon fontSize="small" />
            </Link>
          </Paper>
        </Box>

        <Stack
          direction="row"
          justifyContent="flex-end"
          alignItems="center"
          spacing={0.75}
          sx={{ mt: 2 }}
        >
          <Typography variant="body2" color="text.secondary">
            Also on
          </Typography>
          <Link
            href="https://medium.com/@mnaveensmn"
            target="_blank"
            rel="noopener noreferrer"
            underline="hover"
            sx={{ display: "inline-flex", alignItems: "center", gap: 0.25 }}
          >
            Medium
            <ArrowOutwardIcon sx={{ fontSize: "0.9rem" }} />
          </Link>
        </Stack>
      </Box>
    </Container>
  );
}
