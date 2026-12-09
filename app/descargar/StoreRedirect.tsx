"use client";

import { useEffect } from "react";

const PLAY_STORE_URL =
  "https://play.google.com/store/apps/details?id=com.tocadapp.mobile";

const APP_STORE_URL = "https://apps.apple.com/mx/app/tocadapp/id6828718541";

export default function StoreRedirect() {
  useEffect(() => {
    const userAgent = navigator.userAgent;

    const isAndroid = /Android/i.test(userAgent);

    const isIOS =
      /iPhone|iPad|iPod/i.test(userAgent) ||
      (/Macintosh/i.test(userAgent) && navigator.maxTouchPoints > 1);

    if (isAndroid) {
      window.location.replace(PLAY_STORE_URL);
    } else if (isIOS) {
      window.location.replace(APP_STORE_URL);
    }
  }, []);

  return null;
}
