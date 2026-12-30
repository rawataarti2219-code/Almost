import Link from "next/link";
export default function Brand() {
  return (
    <Link href="/" className="brand" aria-label="ALMOST home">
      <svg
        viewBox="0 0 42 40"
        width="37"
        fill="none"
        strokeWidth="6"
        strokeLinecap="round"
      >
        <path stroke="#428bff" d="M4 33 20 6l16 27" />
        <path stroke="#50efc5" d="M16 33l5-9" />
        <circle cx="27" cy="33" r="3" fill="#50efc5" />
      </svg>
      ALMOST
    </Link>
  );
}
