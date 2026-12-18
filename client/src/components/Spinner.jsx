function Spinner({ light = false, size = 18 }) {
  return (
    <span
      className={`spinner ${light ? "spinner-light" : ""}`}
      style={{ width: size, height: size }}
      role="status"
      aria-label="Loading"
    />
  );
}

export default Spinner;
