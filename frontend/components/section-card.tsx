import type { ReactNode } from "react";

export default function SectionCard({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section className="glass rounded-[28px] p-5 sm:p-6">
      <div className="mb-5">
        <h3 className="text-xl font-semibold tracking-tight">{title}</h3>
        {description ? (
          <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-600">
            {description}
          </p>
        ) : null}
      </div>
      {children}
    </section>
  );
}
