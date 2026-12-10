"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { HeaderItem } from "@/app/types/layout/menu";
import ServiceSubmenuIcon from "./ServiceSubmenuIcon";

export default function MobileHeaderLink({ item, onClose }: { item: HeaderItem; onClose: () => void }) {
  const [submenuOpen, setSubmenuOpen] = useState(false);
  const path = usePathname();

  const normalizePath = (p: string) => {
    if (!p || p === "/") return "/";
    const [pathnameOnly, hash = ""] = p.split("#");
    const base = pathnameOnly.replace(/\/+$/, "") || "/";
    return hash ? `${base}#${hash}` : base;
  };
  const current = path ? normalizePath(path) : "";
  const isActive =
    Boolean(current) &&
    (normalizePath(item.href) === current ||
      Boolean(
        item.submenu &&
          item.submenu.length > 0 &&
          item.submenu.some((s) => normalizePath(s.href) === current),
      ));

  return (
    <div className="relative w-full">
      {item.submenu && item.submenu.length > 0 ? (
        <>
          <div className="flex w-full items-center gap-1">
            <Link
              href={item.href}
              onClick={onClose}
              className={`flex min-w-0 flex-1 items-center py-2 px-3 rounded-md ${
                isActive ? "btn-gradient text-white dark:text-white" : "text-midnight_text dark:text-white"
              }`}
            >
              {item.label}
            </Link>
            <button
              type="button"
              aria-expanded={submenuOpen}
              aria-label={`${submenuOpen ? "Hide" : "Show"} ${item.label}`}
              onClick={() => setSubmenuOpen((prev) => !prev)}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md text-midnight_text dark:text-white"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="1.5em"
                height="1.5em"
                viewBox="0 0 24 24"
                className={`transition-transform ${submenuOpen ? "rotate-180" : ""}`}
              >
                <path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="m7 10l5 5l5-5" />
              </svg>
            </button>
          </div>
          {item.submenu ? (
            <div className={`bg-white dark:bg-darkmode py-2 px-3 w-full space-y-1 ${submenuOpen ? "" : "hidden"}`}>
              {item.submenu.map((subItem) => {
                const active = normalizePath(subItem.href) === current;
                return (
                  <Link
                    key={subItem.slug ?? subItem.href}
                    href={subItem.href}
                    onClick={onClose}
                    className={`flex items-center gap-3 rounded-lg py-2 px-3 text-sm ${
                      active ? "btn-gradient text-white" : "text-midnight_text dark:text-gray hover:bg-light dark:hover:bg-semidark"
                    }`}
                  >
                    <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl bg-white">
                      <ServiceSubmenuIcon item={subItem} />
                    </div>
                    <span className="font-semibold">{subItem.label}</span>
                  </Link>
                );
              })}
            </div>
          ) : null}
        </>
      ) : (
        <Link
          href={item.href}
          onClick={onClose}
          className={`flex items-center justify-between w-full py-2 px-3 rounded-md ${isActive ? "btn-gradient text-white dark:text-white" : "text-midnight_text dark:text-white"}`}
        >
          {item.label}
        </Link>
      )}
    </div>
  );
}
