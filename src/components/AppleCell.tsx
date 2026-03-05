import appleSafe from "@/assets/apple-safe.png";
import appleBomb from "@/assets/apple-bomb.png";
import appleHidden from "@/assets/apple-hidden.png";

const SafeApple = () => (
  <img src={appleSafe} alt="Safe apple" className="w-full h-full object-contain drop-shadow-md rounded-full" />
);

const BombApple = () => (
  <img src={appleBomb} alt="Bomb apple" className="w-full h-full object-contain drop-shadow-md rounded-full" />
);

const HiddenApple = () => (
  <img src={appleHidden} alt="Hidden apple" className="w-full h-full object-contain drop-shadow-md rounded-full" />
);

export { SafeApple, BombApple, HiddenApple };
