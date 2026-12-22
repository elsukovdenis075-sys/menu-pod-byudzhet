import { withBasePath } from "@/lib/paths";

export function BrandMark({
  size = 40,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  return (
    // Static export + GitHub Pages basePath: regular img keeps the mark reliable.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={withBasePath("/assets/ratio-mark.jpg")}
      alt=""
      width={size}
      height={size}
      className={`brand-mark ${className}`.trim()}
    />
  );
}
