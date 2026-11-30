import Link from "next/link";
import { useId } from "react";
import { cn } from "@/lib/utils";

/** The PrimeFX squircle candlestick mark (geometry taken from the original brand SVG). */
export function LogoMark({ className, title }: { className?: string; title?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg
      viewBox="0 0 28.05 28.18"
      className={cn("size-7", className)}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <defs>
        <linearGradient id={`pfx-g-${id}`} x1="1.67" y1="1.68" x2="21.59" y2="21.51" gradientUnits="userSpaceOnUse">
          <stop offset="0.0056" stopColor="#C879FD" />
          <stop offset="0.4171" stopColor="#A852E1" />
          <stop offset="0.4787" stopColor="#A24BDC" />
          <stop offset="0.816" stopColor="#872AC5" />
          <stop offset="1" stopColor="#7C1DBC" />
        </linearGradient>
      </defs>
      <path
        fill={`url(#pfx-g-${id})`}
        d="M27.4919 6.84076C26.9915 3.59403 24.448 1.05506 21.2181 0.555154C18.4598 0.126291 16.0184 0 14.0249 0C11.374 0 8.95352 0.22364 6.81076 0.557785C3.58612 1.06032 1.05567 3.60193 0.555339 6.84076C0.222659 8.99297 0 11.4241 0 14.0867C0 16.7493 0.222659 19.1805 0.555339 21.3327C1.05567 24.5768 3.59922 27.1157 6.83171 27.6183C9.59007 28.0445 12.0315 28.1734 14.0249 28.1734C16.6759 28.1734 19.0963 27.9498 21.2391 27.6156C24.4637 27.1131 26.9942 24.5715 27.4945 21.3327C27.8272 19.1805 28.0498 16.7493 28.0498 14.0867C28.0472 11.4241 27.8246 8.99297 27.4919 6.84076Z"
      />
      <path
        fill="#C879FD"
        d="M15.9448 10.003L14.7268 20.5957C14.656 21.2192 14.0954 21.6639 13.4746 21.5929L9.87278 21.1745C9.25195 21.1035 8.80925 20.5404 8.87998 19.9169L10.0981 9.32421C10.1688 8.70064 10.7294 8.25599 11.3502 8.32703L14.952 8.74537C15.5702 8.81641 16.0156 9.37946 15.9448 10.003Z"
      />
      <path
        fill="#C879FD"
        d="M11.6252 21.7931C11.4968 21.7773 11.3789 21.872 11.3632 22.001L11.1668 23.7138C11.151 23.8427 11.2453 23.9611 11.3737 23.9769C11.502 23.9927 11.6199 23.898 11.6356 23.769L11.8321 22.0562C11.8478 21.9247 11.7535 21.8089 11.6252 21.7931Z"
      />
      <path
        fill="#fff"
        d="M16.4221 5.90668C16.5504 5.92247 16.6683 5.82775 16.684 5.69883L16.8255 4.45697C16.8412 4.32804 16.7469 4.20965 16.6185 4.19386C16.4902 4.17807 16.3723 4.27279 16.3566 4.40171L16.2151 5.64358C16.202 5.77513 16.2937 5.8909 16.4221 5.90668Z"
      />
      <path
        fill="#fff"
        d="M18.1768 6.52528L14.5749 6.10694C13.9541 6.0359 13.3935 6.48055 13.3228 7.10411L12.4688 14.529C12.3981 15.1525 12.8408 15.7156 13.4616 15.7866L17.0635 16.205C17.6843 16.276 18.2449 15.8314 18.3156 15.2078L19.1696 7.78556C19.2403 7.162 18.795 6.59895 18.1768 6.52528Z"
      />
    </svg>
  );
}

export function Logo({ className, href = "/", compact = false }: { className?: string; href?: string; compact?: boolean }) {
  return (
    <Link
      href={href}
      className={cn("group inline-flex items-center gap-2.5 rounded-[6px]", className)}
    >
      <LogoMark className="size-7 transition-transform duration-300 ease-out group-hover:-rotate-6" />
      <span className="flex items-baseline gap-1.5">
        <span className="font-display text-[17px] font-semibold tracking-[-0.03em] text-fg">PrimeFX</span>{" "}
        {!compact && (
          <span className="rounded-[4px] border border-brand-300/30 bg-brand-600/15 px-1.5 py-px font-mono text-[9.5px] font-medium uppercase tracking-[0.2em] text-brand-200">
            Robot
          </span>
        )}
      </span>
    </Link>
  );
}
