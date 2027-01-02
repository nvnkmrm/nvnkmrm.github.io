import { useLayoutEffect } from "react";
import { useLocation, useNavigation, useOutlet } from "react-router-dom";
import Box from "@mui/material/Box";
import Header from "../components/Header";
import Footer from "../components/Footer";
import RouteLoadingSkeleton from "../components/RouteLoadingSkeleton";
import { getBlogPostPreviewFromState } from "../utils/blogNavigation";

/**
 * Root layout wrapper for all pages using MUI
 * Includes header, main content area, and footer
 */
export default function RootLayout() {
  const { pathname, hash } = useLocation();
  const navigation = useNavigation();
  const outlet = useOutlet();
  const isNavigating = navigation.state !== "idle" || outlet === null;
  const destination = navigation.location?.pathname ?? pathname;
  const postPreview = getBlogPostPreviewFromState(
    navigation.location?.state,
  );

  useLayoutEffect(() => {
    if (isNavigating) return;

    if (!hash) {
      window.scrollTo(0, 0);
      return;
    }

    const frame = requestAnimationFrame(() => {
      const heading = document.getElementById(decodeURIComponent(hash.slice(1)));
      heading?.scrollIntoView({ behavior: "instant", block: "start" });
    });

    return () => cancelAnimationFrame(frame);
  }, [hash, isNavigating, pathname]);

  return (
    <Box sx={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <Header />
      <Box component="main" sx={{ flexGrow: 1 }}>
        {isNavigating ? (
          <RouteLoadingSkeleton
            pathname={destination}
            postPreview={postPreview}
          />
        ) : (
          outlet
        )}
      </Box>
      <Footer />
    </Box>
  );
}
