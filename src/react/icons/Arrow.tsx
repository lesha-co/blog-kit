export function Arrow({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/*<path
        d="M15 12.5C15.1801 12.5 15.3468 12.5972 15.4355 12.7539C15.524 12.9105 15.5211 13.1025 15.4287 13.2568L12.4287 18.2568C12.3383 18.4074 12.1756 18.5 12 18.5C11.8244 18.5 11.6617 18.4074 11.5713 18.2568L8.57129 13.2568C8.47885 13.1025 8.47598 12.9105 8.56445 12.7539C8.65321 12.5972 8.81986 12.5 9 12.5H15Z"
        fill="currentColor"
        stroke="currentColor"
        strokeLinejoin="round"
      />
      <path
        d="M12 6V8.5V12"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />*/}
      <path
        d="M12 19C12 15.5 12 6.4 12 5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M16 15C14 16 13 17 12 19C11 17 10 16 7.99998 15"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
