import type { ReactNode } from "react";

export function AccountPage({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <div className="portal-form-stack">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-gray-900">
          {title}
        </h1>
        {description ? (
          <p className="mt-1 text-sm leading-relaxed text-gray-500">
            {description}
          </p>
        ) : null}
      </div>
      {children}
    </div>
  );
}

export function AccountSection({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section className="portal-form-section">
      <div>
        <h2 className="portal-form-title">{title}</h2>
        {description ? (
          <p className="mt-1 text-sm text-gray-500">{description}</p>
        ) : null}
      </div>
      {children}
    </section>
  );
}

export function RecordRow({
  title,
  amount,
  meta,
}: {
  title: string;
  amount: string;
  meta: string;
}) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-gray-200 py-3 last:border-0">
      <div className="min-w-0">
        <p className="text-sm text-gray-900">{title}</p>
        <p className="text-sm text-gray-500">{meta}</p>
      </div>
      <p className="text-sm text-gray-900">{amount}</p>
    </div>
  );
}
