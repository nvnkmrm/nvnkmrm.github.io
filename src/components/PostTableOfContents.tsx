import Accordion from "@mui/material/Accordion";
import AccordionDetails from "@mui/material/AccordionDetails";
import AccordionSummary from "@mui/material/AccordionSummary";
import Box from "@mui/material/Box";
import Link from "@mui/material/Link";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import type { MarkdownHeading } from "../utils/markdownHeadings";

function HeadingLinks({
  headings,
  activeHeading,
  onHeadingSelect,
}: {
  headings: MarkdownHeading[];
  activeHeading: string;
  onHeadingSelect: (id: string) => void;
}) {
  return (
    <Stack
      component="ol"
      spacing={0.75}
      sx={{ m: 0, p: 0, listStyle: "none" }}
    >
      {headings.map((heading) => {
        const isActive = heading.id === activeHeading;

        return (
          <Box
            component="li"
            key={heading.id}
            sx={{ pl: Math.max(0, heading.level - 1) * 1.25 }}
          >
            <Link
              href={`#${heading.id}`}
              onClick={() => onHeadingSelect(heading.id)}
              aria-current={isActive ? "location" : undefined}
              underline="none"
              sx={{
                display: "block",
                py: 0.5,
                borderLeft: "3px solid",
                borderColor: isActive ? "primary.main" : "transparent",
                pl: 1.25,
                borderRadius: 0.75,
                bgcolor: isActive ? "action.selected" : "transparent",
                color: isActive ? "primary.main" : "text.secondary",
                fontSize: "0.875rem",
                lineHeight: 1.4,
                transition:
                  "color 160ms ease, background-color 160ms ease, border-color 160ms ease",
                "@media (prefers-reduced-motion: reduce)": {
                  transition: "none",
                },
                "&:hover": {
                  color: "primary.main",
                  bgcolor: "action.hover",
                },
              }}
            >
              {heading.title}
            </Link>
          </Box>
        );
      })}
    </Stack>
  );
}

export default function PostTableOfContents({
  headings,
  activeHeading,
  onHeadingSelect,
  variant,
}: {
  headings: MarkdownHeading[];
  activeHeading: string;
  onHeadingSelect: (id: string) => void;
  variant: "mobile" | "desktop";
}) {
  if (headings.length === 0) {
    return null;
  }

  if (variant === "mobile") {
    return (
      <Accordion
        disableGutters
        elevation={0}
        sx={{
          display: { lg: "none" },
          mb: 2,
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 2,
          bgcolor: "background.paper",
          "&::before": { display: "none" },
        }}
      >
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            Contents
          </Typography>
        </AccordionSummary>
        <AccordionDetails sx={{ pt: 0 }}>
          <HeadingLinks
            headings={headings}
            activeHeading={activeHeading}
            onHeadingSelect={onHeadingSelect}
          />
        </AccordionDetails>
      </Accordion>
    );
  }

  return (
    <Box
      component="nav"
      aria-label="Table of contents"
      sx={{
        display: { xs: "none", lg: "block" },
        position: "sticky",
        top: 120,
        alignSelf: "start",
        pl: 2,
        borderLeft: "1px solid",
        borderColor: "divider",
        "@media (max-height: 640px)": {
          maxHeight: "calc(100vh - 120px)",
          overflowY: "auto",
        },
      }}
    >
      <Typography
        variant="overline"
        color="text.secondary"
        sx={{ display: "block", mb: 1, fontWeight: 700 }}
      >
        IN THIS ARTICLE
      </Typography>
      <HeadingLinks
        headings={headings}
        activeHeading={activeHeading}
        onHeadingSelect={onHeadingSelect}
      />
    </Box>
  );
}
