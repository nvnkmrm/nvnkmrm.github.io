import { useState } from "react";
import { Link as RouterLink, useLocation } from "react-router-dom";
import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import Popover from "@mui/material/Popover";
import { alpha } from "@mui/material/styles";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import LightModeIcon from "@mui/icons-material/LightMode";
import MenuIcon from "@mui/icons-material/Menu";
import CloseIcon from "@mui/icons-material/Close";
import LeafIcon from "../assets/leaf.svg?react";
import { useColorMode } from "../theme/ColorModeProvider";

const NAV_ITEMS = [
  { label: "Home", to: "/" },
  { label: "Blog", to: "/blog" },
  { label: "About", to: "/about" },
] as const;

const MOBILE_NAV_ID = "site-navigation";

/**
 * Site header with navigation using MUI components.
 * Narrow viewports collapse the links into a menu so the site name and
 * theme control stay readable.
 */
export default function Header() {
  const location = useLocation();
  const { mode, toggleColorMode } = useColorMode();
  const [menuAnchor, setMenuAnchor] = useState<HTMLButtonElement | null>(null);
  const menuOpen = Boolean(menuAnchor);

  const isActive = (path: string) => {
    if (path === "/") return location.pathname === "/";
    return location.pathname.startsWith(path);
  };

  const closeMenu = () => setMenuAnchor(null);

  return (
    <>
      <AppBar
        position="fixed"
        color="default"
        elevation={0}
        sx={{
          bgcolor: (theme) => alpha(theme.palette.background.paper, 0.9),
          backdropFilter: "blur(10px)",
          WebkitBackdropFilter: "blur(10px)",
          borderBottom: "1px solid",
          borderColor: "divider",
        }}
      >
        <Container maxWidth="lg">
          <Toolbar disableGutters sx={{ py: 0.5, minHeight: { xs: 56, sm: 64 } }}>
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
              onClick={closeMenu}
              sx={{
                flexGrow: 1,
                color: "text.primary",
                textDecoration: "none",
                minWidth: 0,
                overflow: "hidden",
                "&:hover": {
                  color: "primary.main",
                },
              }}
            >
              <Typography
                variant="h6"
                component="span"
                sx={{
                  display: "block",
                  fontSize: { xs: "1.05rem", sm: "1.25rem" },
                  fontWeight: 700,
                  letterSpacing: { xs: "-0.02em", sm: "normal" },
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                Naveen’s TechNote
              </Typography>
            </Box>

            <Box
              component="nav"
              aria-label="Main"
              sx={{
                display: { xs: "none", sm: "flex" },
                alignItems: "center",
                gap: 0.5,
              }}
            >
              {NAV_ITEMS.map((item) => {
                const active = isActive(item.to);
                return (
                  <Button
                    key={item.to}
                    component={RouterLink}
                    to={item.to}
                    color={active ? "primary" : "inherit"}
                    aria-current={active ? "page" : undefined}
                    sx={{
                      fontWeight: active ? 600 : 400,
                      minWidth: 0,
                      px: 1.5,
                      fontSize: "0.875rem",
                    }}
                  >
                    {item.label}
                  </Button>
                );
              })}
            </Box>

            <IconButton
              onClick={toggleColorMode}
              color="inherit"
              aria-label={`Switch to ${mode === "light" ? "dark" : "light"} mode`}
              title={`Switch to ${mode === "light" ? "dark" : "light"} mode`}
              size="small"
              sx={{
                ml: { xs: 0.5, sm: 0.75 },
                width: { xs: 44, sm: 34 },
                height: { xs: 44, sm: 34 },
              }}
            >
              {mode === "light" ? <DarkModeIcon /> : <LightModeIcon />}
            </IconButton>

            <IconButton
              color="inherit"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls={menuOpen ? MOBILE_NAV_ID : undefined}
              onClick={(event) =>
                setMenuAnchor(menuOpen ? null : event.currentTarget)
              }
              sx={{
                display: { xs: "inline-flex", sm: "none" },
                ml: 0.5,
                width: 44,
                height: 44,
              }}
            >
              {menuOpen ? <CloseIcon /> : <MenuIcon />}
            </IconButton>
          </Toolbar>
        </Container>
      </AppBar>

      <Popover
        id={MOBILE_NAV_ID}
        open={menuOpen}
        anchorEl={menuAnchor}
        onClose={closeMenu}
        sx={{ zIndex: (theme) => theme.zIndex.appBar - 1 }}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        slotProps={{
          paper: {
            sx: {
              mt: 1,
              minWidth: 220,
              border: "1px solid",
              borderColor: "divider",
            },
          },
        }}
      >
        <Box
          component="nav"
          aria-label="Main"
          sx={{ display: "flex", flexDirection: "column", p: 1 }}
        >
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.to);
            return (
              <Button
                key={item.to}
                component={RouterLink}
                to={item.to}
                onClick={closeMenu}
                color={active ? "primary" : "inherit"}
                aria-current={active ? "page" : undefined}
                sx={{
                  justifyContent: "flex-start",
                  fontWeight: active ? 600 : 400,
                  minHeight: 44,
                  px: 2,
                  fontSize: "1rem",
                }}
              >
                {item.label}
              </Button>
            );
          })}
        </Box>
      </Popover>

      <Toolbar
        aria-hidden="true"
        disableGutters
        sx={{
          py: 0.5,
          minHeight: { xs: 56, sm: 64 },
          borderBottom: "1px solid",
          borderColor: "divider",
        }}
      />
    </>
  );
}
