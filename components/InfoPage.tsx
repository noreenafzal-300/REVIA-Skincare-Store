export default function InfoPage({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <main className="info-page">
      <p className="eyebrow">REVIA SKINCARE</p>
      <h1>{title}</h1>
      {children}
    </main>
  );
}
