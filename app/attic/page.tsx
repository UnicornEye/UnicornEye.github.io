import Image from 'next/image';
import BackButton from '@/src/components/BackButton';
import Ladder from '@/src/components/Ladder';
import TV from '@/src/components/tv';

export default function Component() {
  return (
    <div className="relative flex flex-col flex-1 items-center justify-center bg-zinc-50 font-sans dark:bg-zinc-700 w-full h-full">
      {/* BACKGROUND IMAGES CONTAINER */}
      <div className="absolute inset-0 w-full h-full z-0 pointer-events-none overflow-hidden">
        <div className="absolute inset-0 transform translate-y-2 pointer-events-none">
          <Image
            className="object-cover pointer-events-none -translate-y-[1%]"
            src="/s_attic.svg"
            alt="Background"
            fill
            priority
          />
        </div>
      </div>
       <Ladder to="/tent" rotation={180} className="bottom-[-1%] left-[26%] w-24 h-48" />
       <TV />
    </div>
  );
}