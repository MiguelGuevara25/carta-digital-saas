"use client";

// window.print() solo existe en el navegador, por eso este botón es un componente de cliente.
export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white"
    >
      Imprimir tarjeta
    </button>
  );
}
