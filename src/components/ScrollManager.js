import { useEffect } from "react";
import { useLocation } from "react-router-dom";

// Sayfa değişince başa, #bağlantı varsa ilgili bölüme gider.
function ScrollManager() {
  const { pathname, hash, key } = useLocation();

  useEffect(() => {
    const target = hash && document.getElementById(hash.slice(1));
    if (target) {
      target.scrollIntoView();
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash, key]);

  return null;
}

export default ScrollManager;
