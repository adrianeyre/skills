/** A category's icon, from the ones already in the page (site/icons.ts). */
export function CategoryIcon({
  category,
  size = 16,
}: {
  category: string;
  size?: number;
}) {
  return (
    <svg width={size} height={size} fill="currentColor">
      <use href={`#icon-${category}`} />
    </svg>
  );
}
