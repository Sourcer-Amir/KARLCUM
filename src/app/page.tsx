"use client";
import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";

type Phase = "landing" | "unwrapping" | "scratch" | "revealed" | "flipped";

const MAIN_MESSAGE =
  "Karlita, te agradezco por todo lo que eres, espero en serio que en vacaciones salgamos de que como vagos y te deseo que tengas un buen arco de personaje ahorita que ya estas entrando a tus 20";

const CARD_FRONT_TEXT = "Vale por una salida a la feria o placitos similares";
const CARD_RESTRICTION = "Aplica restricciones";
const EASTER_EGG = "Vieja decrepita";

const BALLOON_COLORS = [
  "#ff6b9d", "#c44dff", "#ffd700", "#ff8c42",
  "#00d4aa", "#ff4757", "#70a1ff", "#ffa502",
];

function Balloons() {
  const balloons = Array.from({ length: 12 }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    delay: Math.random() * 8,
    duration: 8 + Math.random() * 6,
    color: BALLOON_COLORS[i % BALLOON_COLORS.length],
    size: 0.7 + Math.random() * 0.6,
  }));

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      {balloons.map((b) => (
        <div
          key={b.id}
          className="balloon"
          style={{
            left: b.left + "%",
            animationDelay: b.delay + "s",
            animationDuration: b.duration + "s",
            backgroundColor: b.color,
            transform: "scale(" + b.size + ")",
          }}
        >
          <div
            style={{
              position: "absolute",
              bottom: "-20px",
              left: "50%",
              width: "1px",
              height: "20px",
              backgroundColor: "rgba(255,255,255,0.3)",
              transform: "translateX(-50%)",
            }}
          />
        </div>
      ))}
    </div>
  );
}

function GiftBox({ onOpen }: { onOpen: () => void }) {
  const [audioError, setAudioError] = useState(false);

  const handleClick = () => {
    try {
      onOpen();
    } catch {
      setAudioError(true);
      onOpen();
    }
  };

  return (
    <motion.div
      className="flex flex-col items-center justify-center min-h-screen relative z-10 cursor-pointer"
      onClick={handleClick}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8 }}
    >
      <motion.div
        className="animate-float"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 200, delay: 0.3 }}
      >
        <div className="relative">
          <motion.div
            className="w-48 h-48 rounded-2xl bg-gradient-to-br from-fiesta-pink to-fiesta-purple flex items-center justify-center animate-pulse-glow"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <span className="text-7xl">{"🎁"}</span>
          </motion.div>
          <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-6 h-full bg-fiesta-yellow/30 rounded" />
          <div className="absolute top-1/2 -translate-y-1/2 left-0 w-full h-6 bg-fiesta-yellow/30 rounded" />
        </div>
      </motion.div>

      <motion.h1
        className="text-5xl md:text-7xl font-bold mt-8 text-transparent bg-clip-text bg-gradient-to-r from-fiesta-pink via-fiesta-yellow to-fiesta-purple"
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.6 }}
      >
        Karlita
      </motion.h1>

      <motion.p
        className="text-white/70 text-xl mt-4 tracking-widest uppercase"
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 1, 0.5, 1] }}
        transition={{ delay: 1, duration: 2, repeat: Infinity }}
      >
        Toca para abrir {"🎂"}
      </motion.p>
      {audioError && (
        <p className="text-fiesta-yellow/60 text-xs mt-2">No se pudo reproducir el audio</p>
      )}
    </motion.div>
  );
}

function UnwrapAnimation({ onComplete }: { onComplete: () => void }) {
  const completedRef = useRef(false);

  const safeComplete = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    onComplete();
  }, [onComplete]);

  useEffect(() => {
    const timeout = setTimeout(safeComplete, 2500);
    return () => clearTimeout(timeout);
  }, [safeComplete]);

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-[#1a1a2e] to-[#0f3460]"
      initial={{ opacity: 1 }}
      animate={{ opacity: 0 }}
      transition={{ duration: 0.5, delay: 1.5 }}
      onAnimationComplete={safeComplete}
    >
      <motion.div
        className="w-64 h-64 bg-gradient-to-br from-fiesta-pink to-fiesta-purple rounded-2xl relative overflow-hidden"
        initial={{ scale: 1, rotate: 0 }}
        animate={{ scale: 2, rotate: 15, opacity: 0 }}
        transition={{ duration: 1.5, ease: "easeInOut" }}
      >
        <motion.div
          className="absolute inset-0 bg-fiesta-yellow/20"
          initial={{ y: "0%" }}
          animate={{ y: "-100%" }}
          transition={{ duration: 0.8, delay: 0.3 }}
        />
        <motion.div
          className="absolute top-1/3 left-0 w-full h-1/3 bg-fiesta-yellow/30"
          initial={{ x: "0%" }}
          animate={{ x: "-100%" }}
          transition={{ duration: 0.6, delay: 0.5 }}
        />
        <span className="text-8xl absolute inset-0 flex items-center justify-center">{"🎉"}</span>
      </motion.div>
    </motion.div>
  );
}

function ScratchCard({
  width,
  height,
  onReveal,
}: {
  width: number;
  height: number;
  onReveal: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawingRef = useRef(false);
  const hasRevealedRef = useRef(false);
  const [canvasError, setCanvasError] = useState(false);
  const [scratchStuck, setScratchStuck] = useState(false);
  const scratchStartTimeRef = useRef<number>(0);

  const getPos = useCallback(
    (e: React.TouchEvent | React.MouseEvent) => {
      const canvas = canvasRef.current;
      if (!canvas) return { x: 0, y: 0 };
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      if ("touches" in e) {
        const te = e as React.TouchEvent;
        return {
          x: (te.touches[0].clientX - rect.left) * scaleX,
          y: (te.touches[0].clientY - rect.top) * scaleY,
        };
      }
      const me = e as React.MouseEvent;
      return {
        x: (me.clientX - rect.left) * scaleX,
        y: (me.clientY - rect.top) * scaleY,
      };
    },
    []
  );

  const scratch = useCallback(
    (e: React.TouchEvent | React.MouseEvent) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const pos = getPos(e);
      ctx.globalCompositeOperation = "destination-out";
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, 30, 0, Math.PI * 2);
      ctx.fill();
    },
    [getPos]
  );

  const checkReveal = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || hasRevealedRef.current) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) { setCanvasError(true); return; }
    try {
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const pixels = imageData.data;
      let transparent = 0;
      for (let i = 3; i < pixels.length; i += 4) {
        if (pixels[i] === 0) transparent++;
      }
      const total = pixels.length / 4;
      if (transparent / total > 0.5) {
        hasRevealedRef.current = true;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        onReveal();
      }
    } catch {
      setCanvasError(true);
    }
  }, [onReveal]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) { setCanvasError(true); return; }

    const dpr = typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;

    try {
      const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      gradient.addColorStop(0, "#ffd700");
      gradient.addColorStop(0.3, "#ffaa00");
      gradient.addColorStop(0.5, "#ffd700");
      gradient.addColorStop(0.7, "#ffaa00");
      gradient.addColorStop(1, "#ffd700");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = "rgba(180, 130, 0, 0.3)";
      ctx.font = "bold " + 24 * dpr + "px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("Rasca aqui", canvas.width / 2, canvas.height / 2 + 8 * dpr);

      for (let i = 0; i < 30; i++) {
        ctx.beginPath();
        ctx.arc(
          Math.random() * canvas.width,
          Math.random() * canvas.height,
          Math.random() * 3 * dpr,
          0,
          Math.PI * 2
        );
        ctx.fillStyle = "rgba(255,255,255," + (0.2 + Math.random() * 0.3) + ")";
        ctx.fill();
      }
    } catch {
      setCanvasError(true);
    }

    scratchStartTimeRef.current = Date.now();
  }, [width, height]);

  useEffect(() => {
    if (canvasError || hasRevealedRef.current) return;
    const interval = setInterval(() => {
      if (scratchStartTimeRef.current && Date.now() - scratchStartTimeRef.current > 30000) {
        setScratchStuck(true);
        clearInterval(interval);
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [canvasError]);

  const handleStart = useCallback(
    (e: React.TouchEvent | React.MouseEvent) => {
      isDrawingRef.current = true;
      scratch(e);
    },
    [scratch]
  );

  const handleMove = useCallback(
    (e: React.TouchEvent | React.MouseEvent) => {
      if (!isDrawingRef.current) return;
      e.preventDefault();
      scratch(e);
    },
    [scratch]
  );

  const handleEnd = useCallback(() => {
    isDrawingRef.current = false;
    checkReveal();
  }, [checkReveal]);

  if (canvasError) {
    return (
      <div className="absolute inset-0 w-full h-full rounded-2xl z-20 bg-gradient-to-br from-[#1a1a3e] to-[#2d1b69] flex flex-col items-center justify-center p-6">
        <p className="text-white text-sm text-center mb-3">No se pudo cargar el raspadito</p>
        <button
          onClick={onReveal}
          className="px-4 py-2 bg-fiesta-yellow text-black rounded-lg font-semibold text-sm hover:bg-fiesta-orange transition-colors"
        >
          Ver mensaje
        </button>
      </div>
    );
  }

  return (
    <>
      <canvas
        ref={canvasRef}
        className="scratch-canvas absolute inset-0 w-full h-full rounded-2xl z-20"
        onMouseDown={handleStart}
        onMouseMove={handleMove}
        onMouseUp={handleEnd}
        onMouseLeave={handleEnd}
        onTouchStart={handleStart}
        onTouchMove={handleMove}
        onTouchEnd={handleEnd}
      />
      {scratchStuck && !hasRevealedRef.current && (
        <button
          onClick={onReveal}
          className="absolute bottom-2 left-1/2 -translate-x-1/2 z-30 px-3 py-1 bg-fiesta-yellow text-black rounded-lg font-semibold text-xs hover:bg-fiesta-orange transition-colors"
        >
          Revelar mensaje
        </button>
      )}
    </>
  );
}

function CardFlip({ onFlip }: { onFlip: () => void }) {
  const [isFlipped, setIsFlipped] = useState(false);

  const handleClick = () => {
    setIsFlipped(!isFlipped);
    if (!isFlipped) {
      onFlip();
    }
  };

  return (
    <div
      className="w-80 h-52 perspective-1000 cursor-pointer mx-auto mt-8"
      onClick={handleClick}
    >
      <motion.div
        className="w-full h-full relative preserve-3d"
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{ duration: 0.8, ease: "easeInOut" }}
      >
        <div className="absolute inset-0 backface-hidden rounded-2xl bg-gradient-to-br from-fiesta-pink to-fiesta-purple p-6 flex flex-col items-center justify-center border-2 border-fiesta-yellow/50">
          <p className="text-white text-lg text-center font-semibold">
            Toca para ver tu regalo
          </p>
        </div>
        <div
          className="absolute inset-0 backface-hidden rounded-2xl bg-gradient-to-br from-fiesta-teal to-fiesta-purple p-6 flex flex-col items-center justify-center border-2 border-fiesta-yellow/50"
          style={{ transform: "rotateY(180deg)" }}
        >
          <p className="text-white text-xl text-center font-bold leading-relaxed">
            {CARD_FRONT_TEXT}
          </p>
          <p className="text-gray-300 text-sm mt-3 text-center italic">
            {CARD_RESTRICTION}
          </p>
        </div>
      </motion.div>
    </div>
  );
}

export default function Home() {
  const [phase, setPhase] = useState<Phase>("landing");
  const audioRef = useRef<HTMLVideoElement | null>(null);
  const [scratchSize, setScratchSize] = useState({ w: 350, h: 220 });
  const containerRef = useRef<HTMLDivElement>(null);

  const startAudio = useCallback(() => {
    const el = audioRef.current;
    if (el && el.paused) {
      el.play().catch(() => {
        console.warn("Audio playback failed — browser may require user interaction first");
      });
    }
  }, []);

  const handleGiftOpen = useCallback(() => {
    startAudio();
    setPhase("unwrapping");
  }, [startAudio]);

  const handleUnwrapComplete = useCallback(() => {
    setPhase("scratch");
  }, []);

  const handleScratchReveal = useCallback(() => {
    setPhase("revealed");
    confetti({
      particleCount: 200,
      spread: 100,
      origin: { y: 0.6 },
      colors: ["#ff6b9d", "#c44dff", "#ffd700", "#ff8c42", "#00d4aa"],
    });
    setTimeout(() => {
      confetti({
        particleCount: 150,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ["#ff6b9d", "#c44dff", "#ffd700"],
      });
      confetti({
        particleCount: 150,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ["#ff8c42", "#00d4aa", "#ff4757"],
      });
    }, 300);
  }, []);

  const handleFlip = useCallback(() => {
    setPhase("flipped");
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.5 },
      colors: ["#ffd700", "#ff8c42"],
    });
  }, []);

  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        const w = Math.min(containerRef.current.offsetWidth - 32, 400);
        setScratchSize({ w, h: Math.round(w * 0.63) });
      }
    };
    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, [phase]);

  return (
    <main className="min-h-screen relative overflow-hidden" ref={containerRef}>
      <Balloons />
      <video
        ref={audioRef as React.RefObject<HTMLVideoElement>}
        src="/whaza.mp4"
        loop
        playsInline
        preload="auto"
        className="hidden"
      />
      <AnimatePresence mode="wait">
        {phase === "landing" && (
          <GiftBox key="gift" onOpen={handleGiftOpen} />
        )}
        {phase === "unwrapping" && (
          <UnwrapAnimation key="unwrap" onComplete={handleUnwrapComplete} />
        )}
        {phase === "scratch" && (
          <motion.div
            key="scratch"
            className="flex flex-col items-center justify-center min-h-screen px-4 relative z-10"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="text-3xl md:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-fiesta-yellow to-fiesta-pink mb-6 text-center">
              Feliz Cumpleanos, Karlita!
            </h2>
            <div
              className="relative rounded-2xl overflow-hidden shadow-2xl"
              style={{ width: scratchSize.w, height: scratchSize.h }}
            >
              <div className="absolute inset-0 bg-gradient-to-br from-[#1a1a3e] to-[#2d1b69] flex flex-col items-center justify-center p-6 z-10">
                <img
                  src="/kamada.jpeg"
                  alt="Karlita"
                  className="w-20 h-20 rounded-full object-cover border-4 border-fiesta-yellow/60 mb-4"
                />
                <p className="text-white text-sm md:text-base text-center leading-relaxed max-w-[90%]">
                  {MAIN_MESSAGE}
                </p>
                <p className="text-gray-400 text-xs mt-3">{EASTER_EGG}</p>
              </div>
              <ScratchCard
                width={scratchSize.w}
                height={scratchSize.h}
                onReveal={handleScratchReveal}
              />
            </div>
            <p className="text-white/50 text-sm mt-4">Rasca la tarjeta dorada</p>
          </motion.div>
        )}
        {(phase === "revealed" || phase === "flipped") && (
          <motion.div
            key="revealed"
            className="flex flex-col items-center justify-center min-h-screen px-4 relative z-10 py-12"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-3xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-fiesta-yellow via-fiesta-pink to-fiesta-purple mb-6 text-center">
              Feliz Cumpleanos!
            </h2>
            <motion.img
              src="/kamada.jpeg"
              alt="Karlita"
              className="w-32 h-32 rounded-full object-cover border-4 border-fiesta-yellow shadow-lg mb-6"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
            />
            <motion.div
              className="bg-gradient-to-br from-[#1a1a3e]/90 to-[#2d1b69]/90 backdrop-blur-sm rounded-2xl p-8 max-w-lg mx-auto border border-fiesta-pink/30 shadow-2xl"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4 }}
            >
              <p className="text-white text-lg md:text-xl text-center leading-relaxed">
                {MAIN_MESSAGE}
              </p>
              <p className="text-gray-400 text-xs mt-4 text-center">{EASTER_EGG}</p>
            </motion.div>
            <CardFlip onFlip={handleFlip} />
            {phase === "flipped" && (
              <motion.p
                className="text-fiesta-yellow/70 text-sm mt-6 text-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
              >
                Toca de nuevo para voltear
              </motion.p>
            )}
            {phase === "revealed" && (
              <motion.p
                className="text-white/50 text-sm mt-6 text-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
              >
                Toca la tarjeta para ver tu regalo
              </motion.p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
