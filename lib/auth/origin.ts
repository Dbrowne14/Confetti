import "server-only";
import { headers } from "next/headers";

// Base URL for links in auth emails. Supabase only accepts redirect URLs on the
// project's allow list, so a spoofed header can't send users elsewhere.
export const getRequestOrigin = async () => {
  const headerList = await headers();
  const origin = headerList.get("origin");
  if (origin) return origin;
  const host = headerList.get("x-forwarded-host") ?? headerList.get("host");
  const protocol = headerList.get("x-forwarded-proto") ?? "https";
  return `${protocol}://${host}`;
};

export const getAuthConfirmUrl = async () =>
  `${await getRequestOrigin()}/auth/confirm`;
