import Image from "next/image";
import Link from "next/link";

export default function Brand() {
  return (
    <Link className="brand" href="/" aria-label="Inkognito home">
      <Image src="/logo.png" alt="" width={35} height={35} priority />
      Inkognito
    </Link>
  );
}
