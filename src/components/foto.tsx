import Image from "next/image";
import { type ClaveFoto, fotos } from "@/content/fotos";

/** Foto recortada a la proporción de su contenedor. */
export function FotoMarco({
  foto,
  sizes,
  className = "",
  classNameFoto = "",
}: {
  foto: ClaveFoto;
  sizes: string;
  className?: string;
  classNameFoto?: string;
}) {
  const { src, alt } = fotos[foto];
  return (
    <div className={`revelar-foto relative overflow-hidden bg-noche-clara ${className}`}>
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        quality={60}
        placeholder="blur"
        className={`object-cover ${classNameFoto}`}
      />
    </div>
  );
}
