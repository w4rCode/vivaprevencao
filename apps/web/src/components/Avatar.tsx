export const initialsOf = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

/** Photo when the person chose one, initials otherwise. The class sets the size and colour. */
export default function Avatar({
  name,
  photo,
  className,
}: {
  name: string;
  photo?: string;
  className: string;
}) {
  return (
    <span className={`${className} ${photo ? 'has-photo' : ''}`} aria-hidden="true">
      {photo ? <img src={photo} alt="" /> : initialsOf(name)}
    </span>
  );
}
