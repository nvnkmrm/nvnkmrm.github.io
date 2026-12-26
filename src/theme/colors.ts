export const colors = {
  light: {
    primary: {
      main: "#286b5a",
      light: "#6fae9c",
      dark: "#1b5145",
      contrastText: "#ffffff",
    },
    secondary: {
      main: "#a95235",
      light: "#ca8061",
      dark: "#7f3b27",
    },
    background: {
      default: "#f6f5f0",
      paper: "#fffefa",
    },
    text: {
      primary: "#263630",
      secondary: "#5f7169",
    },
    divider: "#dfe5df",
  },
  dark: {
    primary: {
      main: "#87cdb8",
      light: "#a8dece",
      dark: "#4c957f",
      contrastText: "#0b1220",
    },
    secondary: {
      main: "#e5a181",
      light: "#f1b99d",
      dark: "#b97758",
    },
    background: {
      default: "#0b1220",
      paper: "#111b2b",
    },
    text: {
      primary: "#e5e7eb",
      secondary: "#a0aec0",
    },
    divider: "#263449",
  },
  heroGradient: {
    from: "#1f554b",
    to: "#32786b",
  },
  cardShadow: {
    light: "0 1px 3px rgb(38 54 48 / 0.08), 0 1px 2px rgb(38 54 48 / 0.04)",
    lightHover: "0 10px 24px rgb(38 54 48 / 0.12)",
    dark: "0 1px 3px rgb(0 0 0 / 0.25)",
    darkHover: "0 10px 24px rgb(0 0 0 / 0.35)",
  },
} as const;
