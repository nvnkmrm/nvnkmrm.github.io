import Box from "@mui/material/Box";
import type { Components } from "react-markdown";

const markdownTableComponents: Pick<
  Components,
  "table" | "thead" | "tbody" | "tr" | "th" | "td"
> = {
  table: ({ children }) => (
    <Box
      component="table"
      sx={{
        width: "100%",
        my: 2,
        borderCollapse: "collapse",
        borderSpacing: 0,
        tableLayout: "fixed",
        fontSize: { xs: "0.875rem", sm: "1rem" },
      }}
    >
      {children}
    </Box>
  ),
  thead: ({ children }) => (
    <Box component="thead" sx={{ bgcolor: "action.hover" }}>
      {children}
    </Box>
  ),
  tbody: ({ children }) => <Box component="tbody">{children}</Box>,
  tr: ({ children }) => (
    <Box
      component="tr"
      sx={{
        "&:not(:last-child)": {
          borderBottom: "1px solid",
          borderColor: "divider",
        },
      }}
    >
      {children}
    </Box>
  ),
  th: ({ children }) => (
    <Box
      component="th"
      sx={{
        px: { xs: 1, sm: 1.5 },
        py: 1,
        borderBottom: "2px solid",
        borderColor: "divider",
        textAlign: "left",
        fontWeight: 700,
        verticalAlign: "top",
        overflowWrap: "anywhere",
      }}
    >
      {children}
    </Box>
  ),
  td: ({ children }) => (
    <Box
      component="td"
      sx={{
        px: { xs: 1, sm: 1.5 },
        py: 1,
        verticalAlign: "top",
        overflowWrap: "anywhere",
      }}
    >
      {children}
    </Box>
  ),
};

export default markdownTableComponents;
