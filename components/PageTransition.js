"use client";
import { usePathname } from "next/navigation";

export default function PageTransition({ children }) {
  const path = usePathname();
  return <div key={path} className="page-enter">{children}</div>;
}
