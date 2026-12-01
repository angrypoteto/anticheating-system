// A template, unlike a layout, mounts afresh on every navigation, so each page
// in this area rises gently into place as it opens (animate-page-in, globals.css).
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="animate-page-in">{children}</div>;
}
