import { Link } from "@tanstack/react-router";

export function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2 font-semibold">
      <img src="/logo.svg" alt="" className="size-7" />
      LaunchKey
    </Link>
  );
}
