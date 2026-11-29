"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import type { CSSProperties, HTMLAttributes, PointerEvent, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { CheckIcon, CloseIcon } from "@/components/icons";
import {
  ArrowDownRightIcon,
  ArrowUpRightIcon,
  AlertIcon,
  SparkleIcon,
} from "@/components/app-icons";

/* -------------------------------------------------------------------------
   FORMATTING
   ------------------------------------------------------------------------- */

export function formatCurrency(
  value: number,
  options: { decimals?: number; signed?: boolean } = {},
) {
  const decimals = options.decimals ?? 0;
  const formatted = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(Math.abs(value));

  if (value < 0) return `−${formatted}`;
  return options.signed && value > 0 ? `+${formatted}` : formatted;
}

export function formatCompact(value: number) {
  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

/* -------------------------------------------------------------------------
   NUMBER MOTION
   ------------------------------------------------------------------------- */

export function AnimatedNumber({
  value,
  format = "currency",
  decimals = 0,
  className,
  duration = 900,
}: {
  value: number;
  format?: "currency" | "number" | "percent" | "compact";
  decimals?: number;
  className?: string;
  duration?: number;
}) {
  const [display, setDisplay] = useState(0);
  const previous = useRef(0);

  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (reduced) {
      previous.current = value;
      const frame = requestAnimationFrame(() => setDisplay(value));
      return () => cancelAnimationFrame(frame);
    }

    const from = previous.current;
    const start = performance.now();
    let frame = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(from + (value - from) * eased);
      if (t < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        previous.current = value;
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, duration]);

  const text =
    format === "currency"
      ? formatCurrency(display, { decimals })
      : format === "percent"
        ? `${display.toFixed(decimals)}%`
        : format === "compact"
          ? formatCompact(display)
          : new Intl.NumberFormat("en-US", {
              maximumFractionDigits: decimals,
              minimumFractionDigits: decimals,
            }).format(display);

  return <span className={className}>{text}</span>;
}

/* -------------------------------------------------------------------------
   PRIMITIVES
   ------------------------------------------------------------------------- */

export function Card({
  children,
  className,
  hover = false,
  ...props
}: {
  children: ReactNode;
  className?: string;
  hover?: boolean;
} & HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("app-card", hover && "app-card--hover", className)}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  title,
  description,
  action,
  className,
}: {
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-start justify-between gap-3 px-5 pt-5",
        className,
      )}
    >
      <div className="min-w-0">
        <h3 className="text-[0.95rem] font-semibold tracking-[-0.01em] text-app-ink">
          {title}
        </h3>
        {description && (
          <p className="mt-1 text-[0.8rem] leading-relaxed text-app-muted">
            {description}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

const badgeTones = {
  neutral: "bg-app-sunken text-app-muted border-app-border",
  sage: "bg-sage/60 text-accent border-accent-border/70",
  amber: "bg-amber/10 text-amber border-amber/25",
  clay: "bg-clay/10 text-clay border-clay/25",
  sky: "bg-sky/10 text-sky border-sky/25",
  positive: "bg-positive/10 text-positive border-positive/25",
  outline: "bg-transparent text-app-muted border-app-border-strong",
} as const;

export function Badge({
  children,
  tone = "neutral",
  className,
  dot = false,
}: {
  children: ReactNode;
  tone?: keyof typeof badgeTones;
  className?: string;
  dot?: boolean;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[0.68rem] font-medium leading-5",
        badgeTones[tone],
        className,
      )}
    >
      {dot && <span className="size-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}

const avatarTones: Record<string, string> = {
  sage: "bg-accent text-accent-foreground",
  sky: "bg-sky text-white",
  amber: "bg-amber text-white",
  clay: "bg-clay text-white",
  neutral: "bg-app-sunken text-app-ink",
};

export function Avatar({
  initials,
  tone = "sage",
  size = 32,
  className,
}: {
  initials: string;
  tone?: string;
  size?: number;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full font-semibold tracking-wide",
        avatarTones[tone] ?? avatarTones.neutral,
        className,
      )}
      style={{ width: size, height: size, fontSize: size * 0.34 }}
      aria-hidden="true"
    >
      {initials}
    </span>
  );
}

export function Delta({
  value,
  good = true,
  className,
}: {
  value: number;
  good?: boolean;
  className?: string;
}) {
  const positive = value >= 0;
  const Arrow = positive ? ArrowUpRightIcon : ArrowDownRightIcon;
  const tone = positive === good ? "text-positive" : "text-clay";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 text-[0.72rem] font-semibold",
        tone,
        className,
      )}
    >
      <Arrow size={12} />
      {Math.abs(value).toFixed(1)}%
    </span>
  );
}

export function ProgressBar({
  value,
  tone = "accent",
  className,
  height = 6,
}: {
  value: number;
  tone?: "accent" | "amber" | "sky";
  className?: string;
  height?: number;
}) {
  const tones = {
    accent: "bg-accent",
    amber: "bg-amber",
    sky: "bg-sky",
  } as const;

  return (
    <div
      className={cn("w-full overflow-hidden rounded-full bg-app-sunken", className)}
      style={{ height }}
      role="progressbar"
      aria-valuenow={Math.round(value)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={cn(
          "h-full rounded-full transition-[width] duration-700 [transition-timing-function:var(--ease-expo)]",
          tones[tone],
        )}
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  );
}

export function ProgressRing({
  value,
  size = 64,
  stroke = 6,
  label,
  tone = "var(--color-accent)",
}: {
  value: number;
  size?: number;
  stroke?: number;
  label?: ReactNode;
  tone?: string;
}) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - Math.min(100, Math.max(0, value)) / 100);

  return (
    <div
      className="relative inline-flex items-center justify-center"
      style={{ width: size, height: size }}
      role="img"
      aria-label={`${Math.round(value)} percent complete`}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--color-app-sunken)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={tone}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 800ms var(--ease-expo)" }}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-[0.72rem] font-semibold text-app-ink">
        {label ?? `${Math.round(value)}%`}
      </span>
    </div>
  );
}

/* -------------------------------------------------------------------------
   SEGMENTED CONTROL
   ------------------------------------------------------------------------- */

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
  size = "md",
  className,
}: {
  options: { id: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  label: string;
  size?: "sm" | "md";
  className?: string;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        "inline-flex items-center gap-0.5 rounded-lg border border-app-border bg-app-sunken/70 p-0.5",
        className,
      )}
    >
      {options.map((option) => {
        const active = option.id === value;
        return (
          <button
            key={option.id}
            type="button"
            onClick={() => onChange(option.id)}
            aria-pressed={active}
            className={cn(
              "rounded-[0.4rem] font-medium transition-[background-color,color,box-shadow] [transition-duration:var(--duration-fast)] [transition-timing-function:var(--ease-out-soft)]",
              size === "sm"
                ? "px-2.5 py-1 text-[0.72rem]"
                : "px-3 py-1.5 text-[0.78rem]",
              active
                ? "bg-app-surface text-app-ink shadow-[0_1px_2px_rgb(23_32_27_/_0.08)]"
                : "text-app-muted hover:text-app-ink",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

/* -------------------------------------------------------------------------
   CHARTS
   ------------------------------------------------------------------------- */

function smoothPath(points: { x: number; y: number }[]) {
  if (points.length === 0) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length; i++) {
    const previous = points[i - 1];
    const current = points[i];
    const midX = (previous.x + current.x) / 2;
    d += ` C ${midX} ${previous.y}, ${midX} ${current.y}, ${current.x} ${current.y}`;
  }
  return d;
}

export function Sparkline({
  data,
  width = 120,
  height = 36,
  tone = "var(--color-accent)",
  className,
}: {
  data: number[];
  width?: number;
  height?: number;
  tone?: string;
  className?: string;
}) {
  const rawId = useId();
  const id = rawId.replace(/:/g, "");
  const max = Math.max(...data);
  const min = Math.min(...data);
  const span = max - min || 1;
  const points = data.map((value, index) => ({
    x: (index / (data.length - 1)) * 100,
    y: 100 - ((value - min) / span) * 82 - 9,
  }));
  const line = smoothPath(points);
  const area = `${line} L 100 100 L 0 100 Z`;

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className={cn("overflow-visible", className)}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`spark-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={tone} stopOpacity="0.22" />
          <stop offset="100%" stopColor={tone} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#spark-${id})`} />
      <path
        d={line}
        fill="none"
        stroke={tone}
        strokeWidth={1.7}
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        pathLength={1}
        className="chart-line"
      />
    </svg>
  );
}

export type AreaPoint = { month: string; revenue: number; expenses: number };

export function AreaChart({
  data,
  height = 250,
}: {
  data: AreaPoint[];
  height?: number;
}) {
  const [active, setActive] = useState<number | null>(null);
  const rawId = useId();
  const id = rawId.replace(/:/g, "");

  const max =
    Math.max(...data.flatMap((point) => [point.revenue, point.expenses])) * 1.14;
  const x = (index: number) => (index / (data.length - 1)) * 100;
  const y = (value: number) => 100 - (value / max) * 100;

  const revenuePoints = data.map((point, index) => ({
    x: x(index),
    y: y(point.revenue),
  }));
  const expensePoints = data.map((point, index) => ({
    x: x(index),
    y: y(point.expenses),
  }));

  const revenueLine = smoothPath(revenuePoints);
  const expenseLine = smoothPath(expensePoints);
  const revenueArea = `${revenueLine} L 100 100 L 0 100 Z`;

  const handleMove = (event: PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const ratio = (event.clientX - rect.left) / rect.width;
    const index = Math.round(ratio * (data.length - 1));
    setActive(Math.min(data.length - 1, Math.max(0, index)));
  };

  const point = active === null ? null : data[active];

  return (
    <div
      className="relative w-full select-none"
      onPointerMove={handleMove}
      onPointerLeave={() => setActive(null)}
      style={{ touchAction: "pan-y" }}
    >
      <div className="relative" style={{ height }}>
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`rev-${id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2e6b4f" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#2e6b4f" stopOpacity="0" />
            </linearGradient>
          </defs>

          {[20, 40, 60, 80, 100].map((line) => (
            <line
              key={line}
              x1="0"
              x2="100"
              y1={line}
              y2={line}
              stroke="var(--color-app-border)"
              strokeWidth={1}
              strokeDasharray="3 5"
              vectorEffect="non-scaling-stroke"
            />
          ))}

          <path d={revenueArea} fill={`url(#rev-${id})`} />
          <path
            d={revenueLine}
            fill="none"
            stroke="#2e6b4f"
            strokeWidth={2.1}
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            pathLength={1}
            className="chart-line"
            style={{ ["--chart-delay" as string]: "220ms" }}
          />
          <path
            d={expenseLine}
            fill="none"
            stroke="#b98a4e"
            strokeWidth={1.7}
            strokeLinecap="round"
            strokeDasharray="5 4"
            vectorEffect="non-scaling-stroke"
            pathLength={1}
            className="chart-line"
            style={{ ["--chart-delay" as string]: "420ms" }}
          />

          {active !== null && (
            <line
              x1={x(active)}
              x2={x(active)}
              y1="0"
              y2="100"
              stroke="var(--color-app-border-strong)"
              strokeWidth={1}
              vectorEffect="non-scaling-stroke"
            />
          )}
        </svg>

        {/* Points are HTML so they stay round at any width. */}
        {data.map((pointData, index) => (
          <span
            key={pointData.month}
            className={cn(
              "pointer-events-none absolute size-2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-accent transition-[scale,opacity] duration-200",
              active === index ? "scale-125 opacity-100" : "opacity-0",
            )}
            style={{ left: `${x(index)}%`, top: `${y(pointData.revenue)}%` }}
          />
        ))}
        {active !== null && point && (
          <span
            className="pointer-events-none absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-amber"
            style={{ left: `${x(active)}%`, top: `${y(point.expenses)}%` }}
          />
        )}

        {active !== null && point && (
          <div
            className="chart-tip pointer-events-none absolute top-0 z-10 w-40 rounded-lg border border-app-border bg-app-surface/95 p-3 shadow-float backdrop-blur"
            style={{
              left: `${Math.min(84, Math.max(16, x(active)))}%`,
              transform: "translateX(-50%)",
            }}
          >
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-app-faint">
              {point.month} 2026
            </p>
            <dl className="mt-2 space-y-1.5">
              <div className="flex items-center justify-between gap-3">
                <dt className="flex items-center gap-1.5 text-[0.72rem] text-app-muted">
                  <span className="size-1.5 rounded-full bg-accent" />
                  Revenue
                </dt>
                <dd className="text-[0.72rem] font-semibold text-app-ink">
                  {formatCurrency(point.revenue)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="flex items-center gap-1.5 text-[0.72rem] text-app-muted">
                  <span className="size-1.5 rounded-full bg-amber" />
                  Expenses
                </dt>
                <dd className="text-[0.72rem] font-semibold text-app-ink">
                  {formatCurrency(point.expenses)}
                </dd>
              </div>
            </dl>
          </div>
        )}
      </div>

      <div className="mt-3 flex justify-between gap-1">
        {data.map((pointData, index) => (
          <span
            key={pointData.month}
            className={cn(
              "text-[0.62rem] tabular-nums transition-colors",
              index === active ? "text-app-ink" : "text-app-faint",
              index % 2 === 1 && "hidden sm:inline",
            )}
          >
            {pointData.month}
          </span>
        ))}
      </div>
    </div>
  );
}

export function Donut({
  segments,
  centerLabel,
  centerValue,
  size = 168,
}: {
  segments: { label: string; value: number; color: string; share: number }[];
  centerLabel: string;
  centerValue: string;
  size?: number;
}) {
  const stroke = 16;
  const radius = (size - stroke) / 2;
  const offsets = segments.map((_, index) =>
    segments.slice(0, index).reduce((sum, item) => sum + item.share, 0),
  );

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--color-app-sunken)"
          strokeWidth={stroke}
        />
        {segments.map((segment, index) => {
          const dash = Math.max(0, segment.share - 1.2);
          const element = (
            <circle
              key={segment.label}
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={segment.color}
              strokeWidth={stroke}
              strokeLinecap="butt"
              pathLength={100}
              strokeDasharray={`${dash} ${100 - dash}`}
              strokeDashoffset={-offsets[index]}
              className="donut-seg"
              style={{ ["--seg-i" as string]: index }}
            />
          );
          return element;
        })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-[0.68rem] uppercase tracking-[0.12em] text-app-faint">
          {centerLabel}
        </span>
        <span className="mt-0.5 font-serif text-[1.35rem] leading-none text-app-ink">
          {centerValue}
        </span>
      </div>
    </div>
  );
}

export function MiniBars({
  data,
  className,
}: {
  data: number[];
  className?: string;
}) {
  const max = Math.max(...data);
  return (
    <div className={cn("flex h-10 items-end gap-1", className)} aria-hidden="true">
      {data.map((value, index) => (
        <span
          key={index}
          className="chart-bar w-full rounded-sm bg-accent/25"
          style={{
            height: `${Math.max(12, (value / max) * 100)}%`,
            ["--bar-i" as string]: index,
          }}
        />
      ))}
    </div>
  );
}

/* -------------------------------------------------------------------------
   TOASTS
   ------------------------------------------------------------------------- */

type ToastTone = "success" | "info" | "error";

type ToastItem = {
  id: number;
  title: string;
  description?: string;
  tone: ToastTone;
};

const ToastContext = createContext<
  (toast: { title: string; description?: string; tone?: ToastTone }) => void
>(() => {});

export function useToast() {
  return useContext(ToastContext);
}

const toastTones = {
  success: "border-positive/25 bg-positive text-white",
  info: "border-app-border bg-app-surface text-app-ink",
  error: "border-clay/30 bg-clay text-white",
} as const;

function ToastRow({
  toast,
  onDone,
}: {
  toast: ToastItem;
  onDone: (id: number) => void;
}) {
  useEffect(() => {
    const timer = window.setTimeout(() => onDone(toast.id), 4200);
    return () => window.clearTimeout(timer);
  }, [toast.id, onDone]);

  return (
    <div
      role="status"
      className={cn(
        "pointer-events-auto flex w-[min(22rem,calc(100vw-2rem))] items-start gap-3 rounded-xl border px-4 py-3 shadow-float [animation:toast-in_300ms_var(--ease-expo)_both]",
        toastTones[toast.tone],
      )}
    >
      <span className="mt-0.5 shrink-0">
        {toast.tone === "error" ? (
          <AlertIcon size={17} />
        ) : toast.tone === "success" ? (
          <CheckIcon size={17} />
        ) : (
          <SparkleIcon size={17} />
        )}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[0.82rem] font-semibold leading-snug">{toast.title}</p>
        {toast.description && (
          <p
            className={cn(
              "mt-0.5 text-[0.74rem] leading-snug",
              toast.tone === "info" ? "text-app-muted" : "text-white/80",
            )}
          >
            {toast.description}
          </p>
        )}
      </div>
      <button
        type="button"
        onClick={() => onDone(toast.id)}
        aria-label="Dismiss notification"
        className={cn(
          "shrink-0 rounded p-1 transition-opacity hover:opacity-70",
          toast.tone === "info" ? "text-app-muted" : "text-white/80",
        )}
      >
        <CloseIcon size={14} />
      </button>
    </div>
  );
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const counter = useRef(0);

  const remove = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const push = useCallback(
    (toast: { title: string; description?: string; tone?: ToastTone }) => {
      counter.current += 1;
      setToasts((current) => [
        ...current.slice(-3),
        {
          id: counter.current,
          title: toast.title,
          description: toast.description,
          tone: toast.tone ?? "success",
        },
      ]);
    },
    [],
  );

  return (
    <ToastContext.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed bottom-5 right-5 z-100 flex flex-col items-end gap-2">
        {toasts.map((toast) => (
          <ToastRow key={toast.id} toast={toast} onDone={remove} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

/* -------------------------------------------------------------------------
   MODAL + DRAWER
   ------------------------------------------------------------------------- */

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  width = "32rem",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  width?: string;
}) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusable = panelRef.current?.querySelector<HTMLElement>(
      "[data-autofocus], input, select, textarea, button",
    );
    focusable?.focus();
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-100 flex items-end justify-center p-0 sm:items-center sm:p-6">
      <button
        type="button"
        aria-label="Close dialog"
        onClick={onClose}
        className="absolute inset-0 bg-ink/35 backdrop-blur-[2px] [animation:overlay-in_180ms_ease-out_both]"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="relative max-h-[92dvh] w-full overflow-y-auto rounded-t-2xl border border-app-border bg-app-surface p-6 shadow-float [animation:modal-pop_300ms_var(--ease-expo)_both] sm:rounded-2xl"
        style={{ maxWidth: width }}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-[1.05rem] font-semibold tracking-[-0.01em] text-app-ink">
              {title}
            </h2>
            {description && (
              <p className="mt-1 text-[0.82rem] leading-relaxed text-app-muted">
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="-mr-1 -mt-1 inline-flex size-9 items-center justify-center rounded-lg text-app-muted transition-colors hover:bg-app-sunken hover:text-app-ink"
          >
            <CloseIcon size={18} />
          </button>
        </div>
        <div className="mt-5">{children}</div>
      </div>
    </div>
  );
}

export function Drawer({
  open,
  onClose,
  title,
  description,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-100">
      <button
        type="button"
        aria-label="Close panel"
        onClick={onClose}
        className="absolute inset-0 bg-ink/30 backdrop-blur-[2px] [animation:overlay-in_180ms_ease-out_both]"
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="absolute inset-y-0 right-0 flex w-full max-w-[28rem] flex-col border-l border-app-border bg-app-surface shadow-float [animation:drawer-in_340ms_var(--ease-expo)_both]"
      >
        <div className="flex items-start justify-between gap-4 border-b border-app-border px-5 py-4">
          <div>
            <h2 className="text-[1rem] font-semibold text-app-ink">{title}</h2>
            {description && (
              <p className="mt-0.5 text-[0.78rem] text-app-muted">
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            className="-mr-1 inline-flex size-9 items-center justify-center rounded-lg text-app-muted transition-colors hover:bg-app-sunken hover:text-app-ink"
          >
            <CloseIcon size={18} />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">{children}</div>
      </aside>
    </div>
  );
}

/* -------------------------------------------------------------------------
   SMALL PARTS
   ------------------------------------------------------------------------- */

export function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="inline-flex h-5 min-w-5 items-center justify-center rounded border border-app-border bg-app-surface px-1.5 font-sans text-[0.65rem] font-medium text-app-muted shadow-[0_1px_0_rgb(23_32_27_/_0.06)]">
      {children}
    </kbd>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
      {icon && (
        <div className="mb-3 flex size-11 items-center justify-center rounded-full bg-app-sunken text-app-muted">
          {icon}
        </div>
      )}
      <p className="text-[0.9rem] font-semibold text-app-ink">{title}</p>
      {description && (
        <p className="mt-1 max-w-xs text-[0.8rem] leading-relaxed text-app-muted">
          {description}
        </p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function cssVars(vars: Record<string, string | number>) {
  return vars as CSSProperties;
}
