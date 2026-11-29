import { useEffect } from "react";
import { useLocation } from "react-router-dom";

export default function ScrollToTop() {
  const { pathname, search } = useLocation();

  useEffect(() => {
    // Reset immediately when the route changes
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "auto",
    });

    // Reset once more after the new page has rendered
    // to prevent async content from restoring the old position.
    const timer = setTimeout(() => {
      window.scrollTo({
        top: 0,
        left: 0,
        behavior: "auto",
      });
    }, 0);

    return () => clearTimeout(timer);
  }, [pathname, search]);

  return null;
}