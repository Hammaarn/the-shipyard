export default function ClientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      {/* TODO: Authenticated navigation with role switcher */}
      {children}
    </>
  );
}
