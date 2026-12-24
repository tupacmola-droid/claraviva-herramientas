import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center">
      <h1 className="font-display text-4xl text-ink">Página no encontrada</h1>
      <p className="mt-3 text-muted">Esa dirección no existe en ClaraViva Herramientas.</p>
      <Link href="/" className="mt-6 inline-flex min-h-12 items-center rounded-full bg-brand px-5 font-bold text-white">
        Volver al inicio
      </Link>
    </div>
  );
}
