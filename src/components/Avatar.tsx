import Image from "next/image";
import { avatarUrl } from "@/lib/avatar";

export function Avatar({
  firstName,
  path,
  size = 40,
}: {
  firstName: string;
  path: string | null;
  size?: number;
}) {
  const url = avatarUrl(path);
  return (
    <span
      className="relative inline-grid shrink-0 place-items-center overflow-hidden rounded-full bg-sport-soft font-bold text-sport-dark ring-2 ring-sport/20"
      style={{ width: size, height: size, fontSize: size * 0.4 }}
    >
      {url ? (
        <Image src={url} alt="" fill sizes={`${size}px`} className="object-cover" unoptimized />
      ) : (
        firstName.charAt(0).toUpperCase()
      )}
    </span>
  );
}
