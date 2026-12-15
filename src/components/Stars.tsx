interface StarsProps {
  value?: number;
  size?: string;
}

export default function Stars({ value = 0, size = "0.9rem" }: StarsProps) {
  const full = Math.round(value);
  return (
    <span className="stars" style={{ fontSize: size }} aria-label={`${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={i <= full ? "" : "empty"}>★</span>
      ))}
    </span>
  );
}