import { createTheme } from "@mui/material/styles";

export type ColorMode = "light" | "dark";

/**
 * Custom MUI theme configuration
 */
export function getTheme(mode: ColorMode) {
  const isDark = mode === "dark";

  return createTheme({
    palette: {
      mode,
      primary: {
        main: isDark ? "#60a5fa" : "#2563eb",
        light: isDark ? "#93c5fd" : "#60a5fa",
        dark: isDark ? "#3b82f6" : "#1e40af",
        contrastText: isDark ? "#0b1220" : "#ffffff",
      },
      secondary: {
        main: "#7c3aed",
        light: "#a78bfa",
        dark: "#5b21b6",
      },
      background: isDark
        ? {
            default: "#0b1220",
            paper: "#111b2b",
          }
        : {
            default: "#f8fafc",
            paper: "#ffffff",
          },
      text: isDark
        ? {
            primary: "#e5e7eb",
            secondary: "#a0aec0",
          }
        : {
            primary: "#1e293b",
            secondary: "#64748b",
          },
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
              isDark
                ? "0 1px 3px rgb(0 0 0 / 0.3)"
                : "0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)",
            transition: "box-shadow 0.3s ease",
            "&:hover": {
              boxShadow: isDark
                ? "0 10px 24px rgb(0 0 0 / 0.35)"
                : "0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)",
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
