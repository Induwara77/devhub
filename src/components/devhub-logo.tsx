import Image from "next/image";

export function DevHubLogoMark({
  variant = "light",
  size = 36,
}: {
  variant?: "light" | "dark";
  size?: number;
}) {
  if (variant === "dark") {
    return (
      <span
        aria-hidden="true"
        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white p-1 shadow-[0_4px_12px_rgba(0,0,0,0.2)]"
      >
        <Image
          src="/logo.png"
          alt=""
          width={size}
          height={size}
          priority
          className="h-full w-full object-contain"
        />
      </span>
    );
  }

  return (
    <Image
      src="/logo.png"
      alt=""
      aria-hidden="true"
      width={size}
      height={size}
      priority
      className="shrink-0 object-contain"
    />
  );
}
