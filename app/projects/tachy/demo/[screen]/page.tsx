import type { Metadata } from "next";
import { notFound } from "next/navigation";
import DemoApp from "@tachy/demo/DemoApp";
import DemoPortal from "@tachy/demo/DemoPortal";
import { ClientOnly } from "@tachy/embed/ClientOnly";

/*
 * Full-page Tachy screens, loaded into iframes on the case study so the real
 * UI gets its own viewport (its layout switches on media queries).
 */

const screens = {
  dashboard: "/dashboard",
  invoices: "/invoices",
  clients: "/clients",
  portal: null,
} as const;

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(screens).map((screen) => ({ screen }));
}

export const metadata: Metadata = {
  title: "Tachy demo",
  robots: { index: false },
};

export default async function TachyDemoScreen({ params }: { params: Promise<{ screen: string }> }) {
  const { screen } = await params;
  if (!(screen in screens)) notFound();
  const path = screens[screen as keyof typeof screens];

  return (
    <div className="tachy-demo tachy-demo-page" style={{ ["--font-geist" as string]: "Geist, sans-serif" } as React.CSSProperties}>
      {/* eslint-disable-next-line @next/next/no-page-custom-font */}
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@100..900&display=swap" precedence="default" />
      <ClientOnly>{path ? <DemoApp initialPath={path} /> : <DemoPortal />}</ClientOnly>
    </div>
  );
}
