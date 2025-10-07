import { BalanceBeamGame } from "@/components/BalanceBeamGame";
import { MadeWithApplaa } from "@/components/made-with-applaa";

const Index = () => {
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-gradient-to-br from-gray-900 to-gray-800 p-4">
      <header className="text-center mb-8">
        <h1 className="text-4xl md:text-5xl font-bold text-white mb-2">
          Balance Beam Challenge
        </h1>
        <p className="text-lg text-gray-300">
          Keep the ball on the beam for as long as you can!
        </p>
      </header>
      <main>
        <BalanceBeamGame />
      </main>
      <footer className="absolute bottom-0">
        <MadeWithApplaa />
      </footer>
    </div>
  );
};

export default Index;