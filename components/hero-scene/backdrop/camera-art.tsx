/** The 35mm camera, standing on y = 0, its left side at x = 0. */
export function CameraArt() {
  return (
    <>
      <path
        d="M3 -24.5H9V-21H3ZM24 -24H30.5V-21H24ZM12 -21L13.5 -25.5H20.5L22 -21Z"
        fill="var(--hero-room-camera-top)"
      />
      <rect
        y="-17"
        width="34"
        height="17"
        rx="2"
        fill="var(--hero-room-camera)"
      />
      <path
        d="M2 -22H32Q34 -22 34 -20V-15.5H0V-20Q0 -22 2 -22Z"
        fill="var(--hero-room-camera-top)"
      />
      <rect
        x="25.5"
        y="-20"
        width="5"
        height="2.8"
        rx="0.6"
        fill="var(--hero-room-camera)"
      />
      <circle
        cx="17"
        cy="-8.5"
        r="7.6"
        fill="var(--hero-room-camera-top)"
      />
      <circle cx="17" cy="-8.5" r="5.6" fill="var(--hero-room-camera)" />
      <circle
        cx="17"
        cy="-8.5"
        r="3.4"
        fill="var(--hero-room-camera-glass)"
      />
      <circle
        cx="15.6"
        cy="-9.9"
        r="1.1"
        fill="var(--hero-room-camera-top)"
      />
    </>
  );
}
