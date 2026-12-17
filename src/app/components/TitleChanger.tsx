"use client";

import { useEffect } from "react";

export default function TitleChanger() {
  useEffect(() => {
    let pageTitle: string | null = null;

    const away = (message: string) => {
      if (pageTitle === null) pageTitle = document.title;
      document.title = message;
    };

    const back = () => {
      if (pageTitle === null) return;
      document.title = pageTitle;
      pageTitle = null;
    };

    const handleVisibilityChange = () => {
      if (document.hidden) away("Come back soon! 👋");
      else back();
    };
    const handleBlur = () => away("Missing you already! 🥺");

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("blur", handleBlur);
    window.addEventListener("focus", back);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("blur", handleBlur);
      window.removeEventListener("focus", back);
    };
  }, []);

  return null;
}
