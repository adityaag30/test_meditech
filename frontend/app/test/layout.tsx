import type { ReactNode } from "react";
import { ToastProvider } from "@/components/common/Toast";

/**
 * Shared frame of every MEDITECH screen. Each page renders <AppScreen> with its own
 * title, context strip, action panel and footer items, so the chrome stays one component
 * while its content stays per screen.
 */
export default function AppAreaLayout({ children }: { children: ReactNode }) {
  return <ToastProvider>{children}</ToastProvider>;
}
