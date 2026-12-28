import Image from 'next/image';
import Link from 'next/link';
import BirdGame from '@/src/components/Bird';
import ExitSign from '@/src/components/ExitSign';
import Jukebox from '@/src/components/Jukebox';
import Merchant from '@/src/components/Merchant';
import Ladder from '@/src/components/Ladder';
//this is the tent page
export default function Component() {
  return (
    // Changed main layout to 'relative' so the background image can pin itself perfectly behind everything
    <div className="relative flex flex-col flex-1 items-center justify-center bg-zinc-50 font-sans dark:bg-zinc-700 w-full h-full">
      {/* BACKGROUND IMAGES CONTAINER */}
      <div className="absolute inset-0 w-full h-full z-0 pointer-events-none overflow-hidden">
        <div className="absolute inset-0 transform translate-y-2 pointer-events-none">
          <Image
            className="object-cover pointer-events-none -translate-y-[1%]"
            src="/s_tentInner.svg"
            alt="Background"
            fill
            priority
          />
        </div>

      </div>
      <div className="absolute inset-0 pointer-events-none">
        <Image
          className="absolute top-[5%] right-[10%] w-[30%] h-auto animate-lantern-pulse pointer-events-none"
          src="/s_lanternglow.svg"
          alt=""
          width={300}
          height={300}
          priority
        />
        <Image
          className="object-contain pointer-events-none z-10 -translate-x-[-1%]"
          src="/s_lantern.svg"
          alt="lantern"
          fill
          priority
        />
      </div>
      <div className="absolute inset-0 w-full h-full z-30 pointer-events-none -translate-y-[47.5%]">
        <ExitSign />
      </div>
      <div className="absolute inset-0 w-full h-full z-30 pointer-events-none -translate-y-[45%] -translate-x-[-35%]">
        <Jukebox />
      </div>
      <div className="absolute inset-0 w-15 h-15 -translate-y-[100%] -translate-x-[-340%] z-30 pointer-events-none -translate-y-[47.5%]">
        <Ladder />
      </div>
      <Merchant />
    </div>
  );
}
