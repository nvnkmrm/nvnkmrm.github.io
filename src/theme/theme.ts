import { createTheme } from "@mui/material/styles";
import { colors } from "./colors";

export type ColorMode = "light" | "dark";

/**
 * Custom MUI theme configuration
 */
export function getTheme(mode: ColorMode) {
  const isDark = mode === "dark";

  return createTheme({
    palette: {
      mode,
      ...colors[mode],
    },
    typography: {
      fontFamily: "var(--site-font-family)",
      h1: {
        fontSize: "2.5rem",
        fontWeight: 700,
        lineHeight: 1.15,
      },
      h2: {
        fontSize: "1.9rem",
        fontWeight: 700,
        lineHeight: 1.25,
      },
      h3: {
        fontSize: "1.55rem",
        fontWeight: 600,
        lineHeight: 1.3,
      },
      h4: {
        fontSize: "1.3rem",
        fontWeight: 600,
        lineHeight: 1.35,
      },
      body1: {
        fontSize: "1rem",
        lineHeight: 1.6,
      },
    },
    shape: {
      borderRadius: 8,
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          html: {
            overscrollBehaviorY: "none",
          },
          body: {
            overscrollBehaviorY: "none",
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            textTransform: "none",
            fontWeight: 600,
            padding: "7px 16px",
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            boxShadow:
              isDark ? colors.cardShadow.dark : colors.cardShadow.light,
            transition: "box-shadow 0.3s ease",
            "&:hover": {
              boxShadow: isDark
                ? colors.cardShadow.darkHover
                : colors.cardShadow.lightHover,
            },
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            fontWeight: 500,
          },
        },
      },
    },
  },
  );
}
