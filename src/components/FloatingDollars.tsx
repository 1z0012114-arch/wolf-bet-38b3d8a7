import { useMemo } from "react";

const FloatingDollars = () => {
  const dollars = useMemo(() => {
    return Array.from({ length: 40 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 15,
      duration: 10 + Math.random() * 15,
      size: 14 + Math.random() * 20,
      reverse: Math.random() > 0.5,
    }));
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {dollars.map((d) => (
        <span
          key={d.id}
          className={`absolute text-primary/40 font-bold select-none ${
            d.reverse ? "animate-float-dollar-reverse" : "animate-float-dollar"
          }`}
          style={{
            left: `${d.left}%`,
            fontSize: `${d.size}px`,
            animationDelay: `${d.delay}s`,
            animationDuration: `${d.duration}s`,
          }}
        >
          $
        </span>
      ))}
    </div>
  );
};

export default FloatingDollars;
