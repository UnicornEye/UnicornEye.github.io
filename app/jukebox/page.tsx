import Image from 'next/image';
import Link from 'next/link';
import VinylSelector from '@/src/components/VinylSelector';
import MusicNotes from '@/src/components/MusicNotes';
import BackButton from '@/src/components/BackButton';
import localFont from 'next/font/local';

const teletactile = localFont({
  src: '../fonts/Teletactile.ttf',
  display: 'block',
});

export default function Component() {
  return (
    // Changed main layout to 'relative' so the background image can pin itself perfectly behind everything
    <div className="relative flex flex-col flex-1 items-center justify-center bg-zinc-50 font-sans dark:bg-zinc-700 w-full h-full">
      {/* BACKGROUND IMAGES CONTAINER */}
      <div className="absolute inset-0 w-full h-full z-0 pointer-events-none overflow-hidden">
        <div className="absolute inset-0 transform translate-y-2 pointer-events-none">
          <Image
            className="object-cover pointer-events-none -translate-y-[1%]"
            src="/s_jukeboxInside.svg"
            alt="Background"
            fill
            priority
          />
        </div>
        <VinylSelector />
        <div className="absolute inset-0 z-20 pointer-events-none">
        <MusicNotes
            size="w-14 h-14"
            leftSide={[5, 30]}
            rightSide={[65, 90]}
            height={[15, 35]}
        />
        </div>
      </div>
      <BackButton/>
      <p
        className={`${teletactile.className} absolute top-6 inset-x-0 z-30 px-44 text-center text-lg text-black dark:text-white pointer-events-none`}
        >
        all music played composed by me (Vincent)
        </p>
    </div>
  );
}
