import { useEffect, useState } from "react";
import { getResponsiveWallPageSize } from "../utils/dashboardModel.js";

function getCurrentWallPageSize() {
  if (typeof window === "undefined") {
    return getResponsiveWallPageSize(1440);
  }

  return getResponsiveWallPageSize(window.innerWidth);
}

export function useResponsiveWallPageSize() {
  const [wallPageSize, setWallPageSize] = useState(getCurrentWallPageSize);

  useEffect(() => {
    function handleResize() {
      setWallPageSize((current) => {
        const next = getCurrentWallPageSize();
        return next === current ? current : next;
      });
    }

    handleResize();
    window.addEventListener("resize", handleResize);

    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return wallPageSize;
}
