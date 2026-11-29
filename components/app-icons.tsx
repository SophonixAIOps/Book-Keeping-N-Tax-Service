import type { SVGProps } from "react";

export type AppIconProps = { size?: number } & SVGProps<SVGSVGElement>;

function Icon({ size = 18, children, ...props }: AppIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  );
}

export function GridIcon(props: AppIconProps) {
  return (
    <Icon {...props}>
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
    </Icon>
  );
}

export function ReceiptIcon(props: AppIconProps) {
  return (
    <Icon {...props}>
      <path d="M5.5 21V4.5a1 1 0 0 1 1-1h11a1 1 0 0 1 1 1V21l-3.2-1.9L12 21l-3.3-1.9L5.5 21Z" />
      <line x1="9" y1="8" x2="15" y2="8" />
      <line x1="9" y1="11.5" x2="15" y2="11.5" />
      <line x1="9" y1="15" x2="13" y2="15" />
    </Icon>
  );
}

export function ScaleIcon(props: AppIconProps) {
  return (
    <Icon {...props}>
      <line x1="12" y1="4" x2="12" y2="20" />
      <line x1="6" y1="20" x2="18" y2="20" />
      <path d="M4 8h16" />
      <path d="M4 8 1.8 13.5a3.2 3.2 0 0 0 4.4 0L4 8Z" />
      <path d="M20 8l-2.2 5.5a3.2 3.2 0 0 0 4.4 0L20 8Z" />
    </Icon>
  );
}

export function ReportIcon(props: AppIconProps) {
  return (
    <Icon {...props}>
      <path d="M4 20V4" />
      <path d="M4 20h16" />
      <rect x="7.5" y="12" width="3" height="5" rx="0.6" />
      <rect x="12.5" y="8" width="3" height="9" rx="0.6" />
      <rect x="17.5" y="5" width="3" height="12" rx="0.6" />
    </Icon>
  );
}

export function SparkleIcon(props: AppIconProps) {
  return (
    <Icon {...props}>
      <path d="M12 3.5 13.7 9l5.3 1.8-5.3 1.8L12 18l-1.7-5.4L5 10.8 10.3 9 12 3.5Z" />
      <path d="M18.5 16.5l.7 2.1 2.1.7-2.1.7-.7 2.1-.7-2.1-2.1-.7 2.1-.7.7-2.1Z" />
    </Icon>
  );
}

export function BellIcon(props: AppIconProps) {
  return (
    <Icon {...props}>
      <path d="M18 8.5a6 6 0 1 0-12 0c0 5-2 6.5-2 6.5h16s-2-1.5-2-6.5Z" />
      <path d="M10.2 19a2 2 0 0 0 3.6 0" />
    </Icon>
  );
}

export function SearchIcon(props: AppIconProps) {
  return (
    <Icon {...props}>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <line x1="15.5" y1="15.5" x2="20.5" y2="20.5" />
    </Icon>
  );
}

export function SettingsIcon(props: AppIconProps) {
  return (
    <Icon {...props}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z" />
    </Icon>
  );
}

export function PlusIcon(props: AppIconProps) {
  return (
    <Icon {...props}>
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </Icon>
  );
}

export function ChevronDownIcon(props: AppIconProps) {
  return (
    <Icon {...props}>
      <polyline points="6 9.5 12 15.5 18 9.5" />
    </Icon>
  );
}

export function ChevronRightIcon(props: AppIconProps) {
  return (
    <Icon {...props}>
      <polyline points="9.5 6 15.5 12 9.5 18" />
    </Icon>
  );
}

export function FilterIcon(props: AppIconProps) {
  return (
    <Icon {...props}>
      <path d="M4 5h16l-6.2 7.2V19l-3.6 1.5v-8.3L4 5Z" />
    </Icon>
  );
}

export function DownloadIcon(props: AppIconProps) {
  return (
    <Icon {...props}>
      <path d="M12 4v10" />
      <polyline points="8 10.5 12 14.5 16 10.5" />
      <path d="M4.5 17.5V20h15v-2.5" />
    </Icon>
  );
}

export function ClockIcon(props: AppIconProps) {
  return (
    <Icon {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <polyline points="12 7.5 12 12 15.5 14" />
    </Icon>
  );
}

export function ArrowUpRightIcon(props: AppIconProps) {
  return (
    <Icon {...props}>
      <line x1="6.5" y1="17.5" x2="17.5" y2="6.5" />
      <polyline points="8.5 6.5 17.5 6.5 17.5 15.5" />
    </Icon>
  );
}

export function ArrowRightIcon(props: AppIconProps) {
  return (
    <Icon {...props}>
      <line x1="4.5" y1="12" x2="19" y2="12" />
      <polyline points="13 6 19 12 13 18" />
    </Icon>
  );
}

export function ArrowDownRightIcon(props: AppIconProps) {
  return (
    <Icon {...props}>
      <line x1="6.5" y1="6.5" x2="17.5" y2="17.5" />
      <polyline points="17.5 8.5 17.5 17.5 8.5 17.5" />
    </Icon>
  );
}

export function WalletIcon(props: AppIconProps) {
  return (
    <Icon {...props}>
      <rect x="3" y="6" width="18" height="13" rx="2.5" />
      <path d="M3 10h18" />
      <circle cx="17" cy="14.5" r="1.2" fill="currentColor" stroke="none" />
    </Icon>
  );
}

export function BuildingIcon(props: AppIconProps) {
  return (
    <Icon {...props}>
      <rect x="4" y="8" width="7" height="13" rx="1" />
      <rect x="11" y="3" width="9" height="18" rx="1" />
      <line x1="14" y1="7" x2="17" y2="7" />
      <line x1="14" y1="11" x2="17" y2="11" />
      <line x1="14" y1="15" x2="17" y2="15" />
      <line x1="6.8" y1="12" x2="8.2" y2="12" />
      <line x1="6.8" y1="16" x2="8.2" y2="16" />
    </Icon>
  );
}

export function MoreIcon(props: AppIconProps) {
  return (
    <Icon {...props}>
      <circle cx="5" cy="12" r="1.1" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="1.1" fill="currentColor" stroke="none" />
      <circle cx="19" cy="12" r="1.1" fill="currentColor" stroke="none" />
    </Icon>
  );
}

export function HelpIcon(props: AppIconProps) {
  return (
    <Icon {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M9.6 9.3a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1.1 1-1.1 1.9" />
      <circle cx="12" cy="16.6" r="0.9" fill="currentColor" stroke="none" />
    </Icon>
  );
}

export function ArrowLeftIcon(props: AppIconProps) {
  return (
    <Icon {...props}>
      <line x1="20" y1="12" x2="5" y2="12" />
      <polyline points="10.5 6.5 4 12 10.5 17.5" />
    </Icon>
  );
}

export function UploadIcon(props: AppIconProps) {
  return (
    <Icon {...props}>
      <path d="M12 16V5" />
      <polyline points="8 8.5 12 4.5 16 8.5" />
      <path d="M4.5 17.5V20h15v-2.5" />
    </Icon>
  );
}

export function LinkIcon(props: AppIconProps) {
  return (
    <Icon {...props}>
      <path d="M10 14a4.5 4.5 0 0 0 6.4 0l2.2-2.2a4.5 4.5 0 0 0-6.4-6.4L10.9 6.7" />
      <path d="M14 10a4.5 4.5 0 0 0-6.4 0l-2.2 2.2a4.5 4.5 0 0 0 6.4 6.4l1.3-1.3" />
    </Icon>
  );
}

export function LockIcon(props: AppIconProps) {
  return (
    <Icon {...props}>
      <rect x="4.5" y="10" width="15" height="10.5" rx="2" />
      <path d="M8 10V7.5a4 4 0 0 1 8 0V10" />
      <circle cx="12" cy="15" r="1.1" fill="currentColor" stroke="none" />
    </Icon>
  );
}

export function AlertIcon(props: AppIconProps) {
  return (
    <Icon {...props}>
      <path d="M12 4.5 21 20H3L12 4.5Z" />
      <line x1="12" y1="10" x2="12" y2="14.2" />
      <circle cx="12" cy="17.2" r="0.9" fill="currentColor" stroke="none" />
    </Icon>
  );
}

export function SortIcon(props: AppIconProps) {
  return (
    <Icon {...props}>
      <path d="M8 5v14" />
      <polyline points="4.5 8.5 8 5 11.5 8.5" />
      <path d="M16 19V5" />
      <polyline points="12.5 15.5 16 19 19.5 15.5" />
    </Icon>
  );
}

export function CommandIcon(props: AppIconProps) {
  return (
    <Icon {...props}>
      <path d="M9 6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6Z" />
    </Icon>
  );
}

export function SyncIcon(props: AppIconProps) {
  return (
    <Icon {...props}>
      <path d="M20 11a8 8 0 0 0-14.5-4.5L3 9" />
      <path d="M4 13a8 8 0 0 0 14.5 4.5L21 15" />
      <polyline points="3 4.5 3 9 7.5 9" />
      <polyline points="21 19.5 21 15 16.5 15" />
    </Icon>
  );
}

export function WandIcon(props: AppIconProps) {
  return (
    <Icon {...props}>
      <path d="m5 19 9-9" />
      <path d="m14 5 1.2 2.8L18 9l-2.8 1.2L14 13l-1.2-2.8L10 9l2.8-1.2L14 5Z" />
      <path d="m18.5 14 .7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7.7-1.8Z" />
    </Icon>
  );
}

export function UsersIcon(props: AppIconProps) {
  return (
    <Icon {...props}>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3.5 20a5.5 5.5 0 0 1 11 0" />
      <path d="M16 5.4a3.2 3.2 0 0 1 0 6" />
      <path d="M17.4 14.4a5.5 5.5 0 0 1 3.1 4.9" />
    </Icon>
  );
}

export function FileIcon(props: AppIconProps) {
  return (
    <Icon {...props}>
      <path d="M14 3H7a1.5 1.5 0 0 0-1.5 1.5v15A1.5 1.5 0 0 0 7 21h10a1.5 1.5 0 0 0 1.5-1.5V7.5L14 3Z" />
      <path d="M14 3v4.5h4.5" />
    </Icon>
  );
}
