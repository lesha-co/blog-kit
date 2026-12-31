function Key() {
  return (
    <svg
      width="24"
      height="9"
      viewBox="0 0 24 9"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M23 4V5H22V8H21V5H19V7L18 7V5L7 5V4L23 4Z"
        fill="currentColor"
      />
      <circle cx="4.5" cy="4.5" r="3" stroke="currentColor" />
    </svg>
  );
}

function Line() {
  return (
    <svg
      className="line"
      width="24"
      height="9"
      viewBox="0 0 24 9"
      preserveAspectRatio="none"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M0 4H24V5H0V4Z" fill="currentColor" />
    </svg>
  );
}

export function ThematicBreak() {
  return (
    <div className="hr">
      <Line />
      <Key />
      <Line />
    </div>
  );
}
