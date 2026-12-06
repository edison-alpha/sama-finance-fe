import type { NextConfig } from "next";

/**
 * Shared @sama/* packages (sama-packages, sdk-sama) are added to transpilePackages once they are linked.
 * Until then the app runs on fixtures (NEXT_PUBLIC_MOCK=1).
 */
const config: NextConfig = {
  reactStrictMode: true,
  transpilePackages: [],
  /**
   * Lets a phone on the same Wi-Fi open the dev server through the PC's LAN address.
   * Patterns are dot-segment wildcards, so the common private ranges are spelled out.
   */
  allowedDevOrigins: [
    "192.168.*.*", // home and office Wi-Fi
    "10.*.*.*", // corporate and VPN LAN
    "172.20.10.*", // iPhone Personal Hotspot
  ],
};

export default config;
