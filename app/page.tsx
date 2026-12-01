import { ChoiceCards } from "@/components/home/choice-cards";
import { Contact } from "@/components/home/contact";
import { Faq } from "@/components/home/faq";
import { Hero } from "@/components/home/hero";
import { HonestLimits } from "@/components/home/honest-limits";
import { HowItWorks } from "@/components/home/how-it-works";
import { Privacy } from "@/components/home/privacy";
import { TrustStrip } from "@/components/home/trust-strip";

// Each section's top colour matches the previous section's bottom colour:
// Hero (grey to white), TrustStrip (white to grey), HowItWorks (grey to white),
// ChoiceCards (white to grey), Privacy (grey to white), HonestLimits (white to
// grey), Faq (grey to white), Contact (white to grey), then the dark footer.
export default function HomePage() {
  return (
    <main id="main">
      <Hero />
      <TrustStrip />
      <HowItWorks />
      <ChoiceCards />
      <Privacy />
      <HonestLimits />
      <Faq />
      <Contact />
    </main>
  );
}