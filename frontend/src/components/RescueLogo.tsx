interface RescueLogoProps {
  className?: string;
}

/**
 * Custom RescueAI emblem combining a protective shield and emergency triage pulse.
 */
export function RescueLogo({ className = 'h-9 w-9' }: RescueLogoProps) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M20 3L6 8.5V19.2C6 27.9 11.9 35.1 20 37.5C28.1 35.1 34 27.9 34 19.2V8.5L20 3Z"
        fill="#0F172A"
        stroke="#334155"
        strokeWidth="1.5"
      />
      <path
        d="M11 20.5H15.2L17.6 14.5L21.1 25.5L23.8 18.5L25.4 20.5H29"
        stroke="#EF4444"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="29.5" cy="11.5" r="2.5" fill="#DC2626" />
    </svg>
  );
}
