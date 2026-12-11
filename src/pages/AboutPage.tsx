import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import Paper from "@mui/material/Paper";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemText from "@mui/material/ListItemText";
import Link from "@mui/material/Link";
import Stack from "@mui/material/Stack";
import Box from "@mui/material/Box";
import GitHubIcon from "@mui/icons-material/GitHub";
import TwitterIcon from "@mui/icons-material/Twitter";
import LinkedInIcon from "@mui/icons-material/LinkedIn";

/**
 * About page - Information about the blog/author using MUI
 */
export default function AboutPage() {
  return (
    <Container maxWidth="md" sx={{ py: { xs: 3, md: 4 } }}>
      <Typography variant="overline" color="text.secondary">
        THE PERSON BEHIND THE POSTS
      </Typography>
      <Typography variant="h2" component="h1" sx={{ mb: 2 }}>
        About
      </Typography>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "repeat(2, 1fr)" },
          gap: 2,
        }}
      >
        <Paper
          elevation={0}
          sx={{
            gridColumn: { md: "1 / -1" },
            p: 2.5,
            bgcolor: "background.paper",
          }}
        >
          <Typography variant="h4" sx={{ mb: 0.75 }}>
            Hello! 👋
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Welcome to my developer blog. I&apos;m passionate about building
            modern web applications and sharing what I learn along the way.
          </Typography>
        </Paper>

        <Paper elevation={0} sx={{ p: 2.5, bgcolor: "background.paper" }}>
          <Typography variant="h4">What I write about</Typography>
          <List dense disablePadding>
            {[
              "React and modern JavaScript frameworks",
              "TypeScript best practices",
              "Build tools and development workflows",
              "Clean code and software architecture",
              "Performance optimization",
            ].map((topic) => (
              <ListItem key={topic} disablePadding sx={{ py: 0.15 }}>
                <ListItemText
                  primary={<Typography variant="body2">{topic}</Typography>}
                />
              </ListItem>
            ))}
          </List>
        </Paper>

        <Paper elevation={0} sx={{ p: 2.5, bgcolor: "background.paper" }}>
          <Typography variant="h4">Built with</Typography>
          <List dense disablePadding>
            {[
              ["React 19", "UI framework"],
              ["TypeScript", "Type safety"],
              ["Material UI", "Component library"],
              ["Vite", "Build tool"],
              ["React Router", "Routing"],
              ["React Markdown", "Content rendering"],
            ].map(([technology, purpose]) => (
              <ListItem key={technology} disablePadding sx={{ py: 0.15 }}>
                <ListItemText
                  primary={
                    <Typography variant="body2">
                      <Box component="span" sx={{ fontWeight: 600 }}>
                        {technology}
                      </Box>
                      <Box component="span" sx={{ color: "text.secondary" }}>
                        {" "}
                        · {purpose}
                      </Box>
                    </Typography>
                  }
                />
              </ListItem>
            ))}
          </List>
        </Paper>

        <Paper
          elevation={0}
          sx={{
            gridColumn: { md: "1 / -1" },
            p: 2.5,
            bgcolor: "background.paper",
          }}
        >
          <Stack
            direction={{ xs: "column", sm: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", sm: "center" }}
            spacing={1.5}
          >
            <Box>
              <Typography variant="h4" sx={{ mb: 0.5 }}>
                Let&apos;s connect
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Questions, suggestions, or just want to chat about web
                development?
              </Typography>
            </Box>
            <Stack direction="row" spacing={2}>
              <Link
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                color="text.secondary"
                sx={{ display: "flex", "&:hover": { color: "primary.main" } }}
              >
                <GitHubIcon />
              </Link>
              <Link
                href="https://twitter.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Twitter"
                color="text.secondary"
                sx={{ display: "flex", "&:hover": { color: "primary.main" } }}
              >
                <TwitterIcon />
              </Link>
              <Link
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                color="text.secondary"
                sx={{ display: "flex", "&:hover": { color: "primary.main" } }}
              >
                <LinkedInIcon />
              </Link>
            </Stack>
          </Stack>
        </Paper>
      </Box>
    </Container>
  );
}
