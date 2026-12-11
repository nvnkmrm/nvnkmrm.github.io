import { Link as RouterLink, useLocation } from "react-router-dom";
import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import LightModeIcon from "@mui/icons-material/LightMode";
import LeafIcon from "../assets/leaf.svg?react";
import { useColorMode } from "../theme/ColorModeProvider";

/**
 * Site header with navigation using MUI components
 */
export default function Header() {
  const location = useLocation();
  const { mode, toggleColorMode } = useColorMode();

  const isActive = (path: string) => {
    if (path === "/" && location.pathname === "/") return true;
    if (path !== "/" && location.pathname.startsWith(path)) return true;
    return false;
  };

  return (
    <>
      <AppBar
        position="fixed"
        color="default"
        elevation={0}
        sx={{
          bgcolor:
            mode === "light"
              ? "rgba(255, 255, 255, 0.82)"
              : "rgba(11, 18, 32, 0.82)",
          backdropFilter: "blur(10px)",
          WebkitBackdropFilter: "blur(10px)",
          borderBottom: "1px solid",
          borderColor: "divider",
        }}
      >
        <Container maxWidth="lg">
          <Toolbar disableGutters sx={{ py: 0.5 }}>
            <Box
              component="span"
              sx={{
                display: "inline-flex",
                alignItems: "center",
                width: { xs: 24, sm: 32 },
                height: { xs: 24, sm: 32 },
                mr: { xs: 0.5, sm: 1 },
                flexShrink: 0,
              }}
            >
              <LeafIcon style={{ width: "100%", height: "100%" }} />
            </Box>
            <Box
              component={RouterLink}
              to="/"
              sx={{
                flexGrow: 1,
                color: "text.primary",
                textDecoration: "none",
                minWidth: 0,
                "&:hover": {
                  color: "primary.main",
                },
              }}
            >
              <Typography
                variant="h6"
                component="span"
                sx={{
                  fontSize: { xs: "0.8125rem", sm: "1.25rem" },
                  fontWeight: 700,
                  letterSpacing: { xs: "-0.03em", sm: "normal" },
                  whiteSpace: "nowrap",
                }}
              >
                Naveen’s TechNote
              </Typography>
            </Box>

            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: { xs: 0, sm: 0.5 },
              }}
            >
              <Button
                component={RouterLink}
                to="/"
                color={
                  isActive("/") && location.pathname === "/"
                    ? "primary"
                    : "inherit"
                }
                sx={{
                  fontWeight:
                    isActive("/") && location.pathname === "/" ? 600 : 400,
                  minWidth: 0,
                  px: { xs: 0.5, sm: 1.5 },
                  fontSize: { xs: "0.75rem", sm: "0.875rem" },
                }}
              >
                Home
              </Button>
              <Button
                component={RouterLink}
                to="/blog"
                color={isActive("/blog") ? "primary" : "inherit"}
                sx={{
                  fontWeight: isActive("/blog") ? 600 : 400,
                  minWidth: 0,
                  px: { xs: 0.5, sm: 1.5 },
                  fontSize: { xs: "0.75rem", sm: "0.875rem" },
                }}
              >
                Blog
              </Button>
              <Button
                component={RouterLink}
                to="/about"
                color={isActive("/about") ? "primary" : "inherit"}
                sx={{
                  fontWeight: isActive("/about") ? 600 : 400,
                  minWidth: 0,
                  px: { xs: 0.5, sm: 1.5 },
                  fontSize: { xs: "0.75rem", sm: "0.875rem" },
                }}
              >
                About
              </Button>
              <IconButton
                onClick={toggleColorMode}
                color="inherit"
                size="small"
                aria-label={`Switch to ${mode === "light" ? "dark" : "light"} mode`}
                title={`Switch to ${mode === "light" ? "dark" : "light"} mode`}
                sx={{ ml: { xs: 0.25, sm: 0.75 } }}
              >
                {mode === "light" ? <DarkModeIcon /> : <LightModeIcon />}
              </IconButton>
            </Box>
          </Toolbar>
        </Container>
      </AppBar>
      <Toolbar
        aria-hidden="true"
        disableGutters
        sx={{ py: 0.5, borderBottom: "1px solid", borderColor: "divider" }}
      />
    </>
  );
}
