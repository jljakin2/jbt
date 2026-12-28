/** The rover, facing right, its wheels on y = 0 and its tail at x = 0. */
export function RoverArt() {
  return (
    <>
      <g fill="var(--hero-room-rover-far)">
        <circle cx="7.5" cy="-5.5" r="3.6" />
        <circle cx="18.5" cy="-5.5" r="3.6" />
        <circle cx="29" cy="-5.5" r="3.6" />
      </g>
      <path
        d="M10 -11.5L4.5 -4M10 -11.5L15.5 -4M22 -11.5L26.5 -4M24.5 -15V-24.5L26.5 -26M6 -15V-19.5"
        stroke="var(--hero-room-stand)"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <g fill="var(--hero-room-rover-wheel)">
        <circle cx="4.5" cy="-4" r="4" />
        <circle cx="15.5" cy="-4" r="4" />
        <circle cx="26.5" cy="-4" r="4" />
      </g>
      <g fill="var(--hero-room-camera-top)">
        <circle cx="4.5" cy="-4" r="1.3" />
        <circle cx="15.5" cy="-4" r="1.3" />
        <circle cx="26.5" cy="-4" r="1.3" />
      </g>
      <rect
        x="2"
        y="-15"
        width="27"
        height="5.5"
        rx="1.5"
        fill="var(--hero-room-rover)"
      />
      <rect
        x="8.5"
        y="-17"
        width="13"
        height="2.4"
        rx="0.6"
        fill="var(--hero-room-book-g)"
        transform="rotate(-3 15 -16)"
      />
      <rect
        x="22"
        y="-31"
        width="9"
        height="6"
        rx="1.5"
        fill="var(--hero-room-camera-top)"
        transform="rotate(8 26.5 -28)"
      />
      <circle
        cx="28.4"
        cy="-27.6"
        r="1.5"
        fill="var(--hero-room-rover-wheel)"
      />
      <circle
        cx="6"
        cy="-21"
        r="2.6"
        fill="var(--hero-room-camera-top)"
      />
    </>
  );
}
