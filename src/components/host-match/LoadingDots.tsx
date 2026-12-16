import { LottieLight } from "lottie-react";
import { useEffect, useState } from "react";
import orbit from "../../../assets/animations/loadingdots-orbit.json";

export default function LoadingDots() {
  const [motion] = useState(() =>
    window.matchMedia("(prefers-reduced-motion: reduce)"),
  );
  const [reduced, setReduced] = useState(motion.matches);

  useEffect(() => {
    const update = () => setReduced(motion.matches);
    motion.addEventListener("change", update);
    return () => motion.removeEventListener("change", update);
  }, [motion]);

  return (
    <LottieLight
      key={String(reduced)}
      src={orbit}
      autoplay={!reduced}
      loop
      className="size-full"
    />
  );
}
