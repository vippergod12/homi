"use client";

export default function AdminTemplate({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="page-transition page-transition--admin">{children}</div>;
}
