import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import localFont from "next/font/local";
import { ThemeProvider } from "next-themes"; 
import ThemeToggle from "../src/components/ThemeToggle"; 
import "./globals.css";
import Transition from "../src/components/Transition";
import ClickSound from "../src/components/ClickSound";
import MusicProvider from "../src/components/MusicProvider";
import NavMenu from "../src/components/NavMenu";
import VolumeSlider from "../src/components/VolumeSlider";
import ScreenEffectToggle from "../src/components/ScreenEffectToggle";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const gameBoyFont = localFont({
  src: "./fonts/GameCube.ttf",
  display: 'swap',
});

export var metadata: Metadata = {
  title: "VJ-Site",
  description: "Vincent Jiang's Personal Website and Portfolio type shbang",
  icons: {
    icon: [
      {
        url: "/web-light.ico",
        media: "(prefers-color-scheme: light)",
      },
      {
        url: "/web-dark.ico",
        media: "(prefers-color-scheme: dark)",
      },
    ],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // 1. Keep suppressHydrationWarning on the html tag
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-full flex flex-col">  
        <ClickSound />
        {/* 2. Wrap your layout content inside ThemeProvider */}
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={true}>
          <MusicProvider>
          <div className="fixed inset-0 pointer-events-none flex items-center justify-center z-50">
            {/* Dark mode styles will now accurately reflect the html class */}
            <div className="flex-1 h-full bg-[#4B0082] dark:bg-[#150041] relative">
              <NavMenu />
              <img
                src="/s_dpadreal.svg"
                alt=""
                draggable={false}
                className="absolute bottom-[18%] left-1/2 -translate-x-1/2 w-[55%] h-auto"
              />
            </div>

            {/* Main Square Framing Container */}
            <div className="border-[1.25rem] border-black border-solid bg-transparent pointer-events-auto h-[calc(var(--u)*898)] aspect-square flex flex-col justify-end relative overflow-hidden">
              
              {/* Embedded LCD Screen Effect Area */}
              <div className="relative flex-grow w-full overflow-hidden bg-zinc-300">
                
                {/* Windows that sit above the screen effect */}
                <div id="screen-modal-root" className="custom-cursor-area absolute inset-0 z-[60] pointer-events-none" />

                {/* HARDWARE OVERLAYS */}
                <div className="screen-effects absolute inset-0 pointer-events-none z-50 isolate">
                  {/* Flickering Subpixel Matrix Grid */}
                  <div 
                    className="absolute inset-0 animate-matrix-flicker"
                    style={{
                      backgroundImage: `
                        linear-gradient(rgba(0, 0, 0, 1) 50%, transparent 50%),
                        linear-gradient(90deg, rgba(0, 0, 0, 1) 50%, transparent 50%)
                      `,
                      backgroundSize: '5px 5px',
                    }}
                  />

                  {/* Bezel Depth Edge Shadow */}
                  <div className="absolute inset-0 shadow-[inset_0_4px_12px_rgba(0,0,0,0.3)]" />

                  <div 
                    className="absolute inset-0 opacity-40 mix-blend-screen" 
                    style={{
                      background: 'radial-gradient(circle, transparent 60%, rgba(255,255,255,0.3) 150%)'
                    }}
                  />
                  <div 
                    className="absolute inset-0 opacity-60 pointer-events-none" 
                    style={{
                      background: 'radial-gradient(circle, transparent 50%, rgba(0,0,0,0.9) 150%)'
                    }}
                  />
                </div>

                <main className="relative z-0 w-full h-full flex flex-col font-mono text-zinc-900 select-none custom-cursor-area">
                  <div className="w-full h-full box-border overflow-hidden [&>*]:w-full [&>*]:h-full">
                      <Transition>{children}</Transition>
                  </div>
                </main>

              </div>

              <div className="w-full h-10 bg-black flex items-center justify-center p-4 z-10">
                <p className={`${gameBoyFont.className} text-white text-4xl text-center tracking-wider`}>
                  VINCENT JIANG
                </p>
              </div>
              
            </div>
            
            <div className="flex-1 h-full bg-[#4B0082] dark:bg-[#150041] relative p-6">
              <div className="absolute top-6 left-6 flex flex-col items-center gap-1">
                <div className="w-5 h-5 rounded-full bg-[#00ff00] shadow-[0_0_8px_#00ff00] animate-pulse" />
                <span className="text-[10px] text-white/50 tracking-tighter uppercase font-sans">
                  Power
                </span>
              </div>
              <div className="absolute top-3.5 left-15 flex items-center gap-2 pointer-events-auto">
                <ThemeToggle />
              </div>
              <div className="absolute top-[-15] left-4 pointer-events-auto">
                <VolumeSlider />
              </div>
              <div className="absolute top-3.5 left-25 pointer-events-auto">
                <ScreenEffectToggle />
              </div>
              <div className="absolute bottom-[50%] left-1/2 -translate-x-1/2 w-[70%] aspect-[3/2]">
                  <img
                    src="/s_B.svg"
                    alt=""
                    draggable={false}
                    className="absolute bottom-0 left-0 w-[45%] h-auto"
                  />
                  <img
                    src="/s_A.svg"
                    alt=""
                    draggable={false}
                    className="absolute top-0 right-0 w-[45%] h-auto"
                  />
                </div>
            </div>
          </div>
          </MusicProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}