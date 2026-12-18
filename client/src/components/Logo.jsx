// App logo: gradient rounded square (pure CSS) with a white capsule icon.
// No SVG gradient ids are used, so it renders correctly even when several logos are on the page.
function Logo({ size = 36 }) {
  return (
    <span className="logo" style={{ width: size, height: size }} aria-hidden="true">
      <svg width={size * 0.7} height={size * 0.7} viewBox="0 0 64 64">
        <rect x="8" y="22" width="48" height="20" rx="10" transform="rotate(-40 32 32)" fill="#fff" />
        <path d="M24 17l18 22" stroke="#2563eb" strokeWidth="3.5" strokeLinecap="round" />
      </svg>
    </span>
  );
}

export default Logo;
