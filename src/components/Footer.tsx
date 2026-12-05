import Link from "next/link";
import Brand from "./Brand";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-inner">
        <Brand />
        <small>Made in Nigeria · © {new Date().getFullYear()}</small>
        <div>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
        </div>
      </div>
    </footer>
  );
}
