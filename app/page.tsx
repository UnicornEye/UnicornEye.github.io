import Image from 'next/image';
import Link from 'next/link';
import BirdGame from '@/src/components/Bird';
import Tent from '@/src/components/Tent';
import DuckRoast from '@/src/components/DuckRoast';

export default function Component() {
  return (
    // Changed main layout to 'relative' so the background image can pin itself perfectly behind everything
    <div className="relative flex flex-col flex-1 items-center justify-center bg-zinc-50 font-sans dark:bg-zinc-700 w-full h-full">
      {/* BACKGROUND IMAGES CONTAINER */}
      <div className="absolute inset-0 w-full h-full z-0 pointer-events-none overflow-hidden">
      <div className="absolute inset-0 w-full h-full pointer-events-auto">
        <BirdGame />
      </div>
        <div className="absolute inset-0 transform translate-y-2 pointer-events-none">
          <Image
            className="dark:invert object-cover pointer-events-none"
            src="/s_bckg.svg"
            alt="Background"
            fill
            priority
          />
          <Image
            className="object-cover dark:hidden pointer-events-none"
            src="/s_cactus.svg"
            alt="cacti"
            fill
            priority
          />
          <Image
            className="object-cover hidden dark:block pointer-events-none"
            src="/s_cactusdark.svg"
            alt="cacti"
            fill
            priority
          />
        </div>
        <div className="absolute inset-0 transform translate-y-2 pointer-events-none z-[-1]">
          <Image
              className="dark:invert object-cover pointer-events-none"
              src="/s_hometitle.svg"
              alt="Background"
              fill
              priority
            />
          </div>
        <div className="absolute inset-0 pointer-events-none">
          <Image
            className="object-contain hidden dark:block [animation-direction:alternate] opacity-80 transform translate-y-30 scale-[0.70] pointer-events-none"
            src="/s_fireglow.svg"
            alt="campfire"
            fill
            priority
          />
          <Image
            className="object-contain pointer-events-none"
            src="/s_campfire.svg"
            alt="campfire"
            fill
            priority
          />
          <Image
            className="object-contain pointer-events-none -translate-x-[5%]"
            src="/s_man.svg"
            alt="man"
            fill
            priority
          />
        </div>

      </div>
      <div className="absolute inset-0 w-full h-full z-30 pointer-events-none">
        <Tent />
      </div>
     <div className="absolute w-55 h-55 -translate-x-[-8%] -translate-y-[-150%] pointer-events-none z-10">
      <DuckRoast />
    </div>
    </div>
  );
}
