import Image from "next/image";
import Link from "next/link";
import escudo from "@/assets/escudo.svg";

/** Escudo original del salón, vectorizado, con el nombre al lado. */
export function Marca({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`flex items-center gap-3 ${className}`} aria-label="Real Victoria, ir al inicio">
      <Image src={escudo} alt="" className="h-13 w-auto" loading="eager" unoptimized />
      <span className="font-titulo text-[1.375rem] leading-none font-semibold tracking-tight">Real Victoria</span>
    </Link>
  );
}
