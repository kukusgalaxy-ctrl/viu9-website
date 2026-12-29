import Link from "next/link";
import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-24 text-center space-y-5">
      <p className="text-xs font-bold uppercase tracking-widest text-gold-deep">
        404 · Page Not Found
      </p>
      <h1 className="font-display text-3xl font-semibold text-ink">
        Looks like that frame walked off the tray.
      </h1>
      <p className="text-sm text-muted">
        Explore our wholesale-direct eyewear, spare parts, or weekly drops instead.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link href="/">
          <Button variant="primary">Back to Home</Button>
        </Link>
        <Link href="/eyeglasses">
          <Button variant="outline">Shop Eyeglasses</Button>
        </Link>
      </div>
    </div>
  );
}
