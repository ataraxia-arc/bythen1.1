import type { ReactNode } from "react";

export function Panel({
  title,
  children,
  id,
}: {
  title: string;
  eyebrow?: string;
  children: ReactNode;
  id?: string;
}) {
  return (
    <section id={id} className="border-t border-ink pt-5">
      <h2 className="font-display text-3xl leading-none tracking-tight text-ink">{title}</h2>
      <div className="mt-5">{children}</div>
    </section>
  );
}
