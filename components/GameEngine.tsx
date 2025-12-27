import React, { useRef, useEffect, useState, useCallback } from 'react';
import { 
  CANVAS_WIDTH, 
  CANVAS_HEIGHT, 
  BAG_WIDTH_BASE, 
  BAG_HEIGHT, 
  BAG_Y_OFFSET, 
  getLevelConfig, 
  OBJECT_SIZE, 
  LOGO_MAX_WIDTH,
  LOGO_MAX_HEIGHT,
  BRAND_LOGOS, 
  BOOSTER_EMOJI, 
  KILLER_EMOJI 
} from '../constants';
import { FallingObject } from '../types';

interface GameEngineProps {
  playerName: string;
  onGameOver: (score: number) => void;
}

// Helper function to draw rounded rectangles (for fallback)
const drawRoundedRect = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
  if (w < 2 * r) r = w / 2;
  if (h < 2 * r) r = h / 2;
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
};

const GameEngine: React.FC<GameEngineProps> = ({ playerName, onGameOver }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // Game State Refs
  const scoreRef = useRef(0);
  const livesRef = useRef(3);
  const levelRef = useRef(1);
  const timeLeftRef = useRef(0);
  const objectsRef = useRef<FallingObject[]>([]);
  const bagRef = useRef({ x: CANVAS_WIDTH / 2 - BAG_WIDTH_BASE / 2, width: BAG_WIDTH_BASE });
  const isGameOverRef = useRef(false);
  const lastTimeRef = useRef(0);
  const lastSpawnRef = useRef(0);
  const boosterUntilRef = useRef(0);
  const killerUntilRef = useRef(0);
  
  // Image Cache
  const loadedImagesRef = useRef<Record<string, HTMLImageElement>>({});

  // UI Refs
  const lastUiBoosterTimeRef = useRef(0);
  const lastUiKillerTimeRef = useRef(0);

  // React State for UI updates
  const [uiScore, setUiScore] = useState(0);
  const [uiLives, setUiLives] = useState(3);
  const [uiTime, setUiTime] = useState(60);
  const [uiLevel, setUiLevel] = useState(1);
  const [uiBoosterTime, setUiBoosterTime] = useState(0);
  const [uiKillerTime, setUiKillerTime] = useState(0);
  const [levelMessage, setLevelMessage] = useState<string | null>(null);

  // Preload Images
  useEffect(() => {
    BRAND_LOGOS.forEach(brand => {
      const img = new Image();
      img.src = brand.src;
      img.onload = () => {
        loadedImagesRef.current[brand.name] = img;
      };
    });
  }, []);

  // Initialize Game
  const initLevel = (lvl: number) => {
    const config = getLevelConfig(lvl);
    levelRef.current = lvl;
    timeLeftRef.current = config.duration;
    objectsRef.current = [];
    
    setUiLevel(lvl);
    setUiTime(config.duration);
    
    setLevelMessage(`Level ${lvl}`);
    setTimeout(() => setLevelMessage(null), 2000);
  };

  useEffect(() => {
    initLevel(1);
    lastTimeRef.current = performance.now();
    
    // Keyboard controls
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isGameOverRef.current) return;
      const speed = 30;
      if (e.key === 'ArrowLeft') {
        bagRef.current.x = Math.max(0, bagRef.current.x - speed);
      } else if (e.key === 'ArrowRight') {
        bagRef.current.x = Math.min(CANVAS_WIDTH - bagRef.current.width, bagRef.current.x + speed);
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    // Mouse & Touch controls
    const canvas = canvasRef.current;
    if (canvas) {
      const updateBagPosition = (clientX: number) => {
        if (isGameOverRef.current) return;
        const rect = canvas.getBoundingClientRect();
        
        const scaleX = CANVAS_WIDTH / rect.width;
        const inputX = (clientX - rect.left) * scaleX;
        
        // Expanded bounds check to allow dragging slightly outside canvas
        const expandedBounds = 100; 
        if (clientX < rect.left - expandedBounds || clientX > rect.right + expandedBounds) {
          return;
        }

        // Center bag
        const newX = inputX - bagRef.current.width / 2;
        bagRef.current.x = Math.max(0, Math.min(CANVAS_WIDTH - bagRef.current.width, newX));
      };

      const handleTouchMove = (e: TouchEvent) => {
        e.preventDefault();
        updateBagPosition(e.touches[0].clientX);
      };

      const handleMouseMove = (e: MouseEvent) => {
         updateBagPosition(e.clientX);
      };
      
      window.addEventListener('mousemove', handleMouseMove);
      canvas.addEventListener('touchmove', handleTouchMove, { passive: false });
      
      return () => {
        window.removeEventListener('keydown', handleKeyDown);
        window.removeEventListener('mousemove', handleMouseMove);
        canvas.removeEventListener('touchmove', handleTouchMove);
      };
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Main Game Loop
  useEffect(() => {
    let animationFrameId: number;

    const render = (time: number) => {
      if (isGameOverRef.current) return;

      const dt = time - lastTimeRef.current;
      lastTimeRef.current = time;

      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (!canvas || !ctx) return;

      const config = getLevelConfig(levelRef.current);

      // 1. Update Timer
      if (Math.floor(timeLeftRef.current) !== Math.floor(timeLeftRef.current - dt / 1000)) {
         setUiTime(Math.ceil(timeLeftRef.current - dt / 1000));
      }
      timeLeftRef.current -= dt / 1000;

      if (timeLeftRef.current <= 0) {
        scoreRef.current += 100;
        initLevel(levelRef.current + 1);
      }

      // 2. Update Bag Size
      let currentBagWidth = BAG_WIDTH_BASE;
      const boosterLeft = Math.max(0, Math.ceil((boosterUntilRef.current - time) / 1000));
      if (boosterLeft > 0) currentBagWidth *= 2;
      const killerLeft = Math.max(0, Math.ceil((killerUntilRef.current - time) / 1000));
      if (killerLeft > 0) currentBagWidth *= 0.5;

      bagRef.current.width = currentBagWidth;
      bagRef.current.x = Math.min(CANVAS_WIDTH - bagRef.current.width, Math.max(0, bagRef.current.x));

      // Sync UI
      if (boosterLeft !== lastUiBoosterTimeRef.current) {
        setUiBoosterTime(boosterLeft);
        lastUiBoosterTimeRef.current = boosterLeft;
      }
      if (killerLeft !== lastUiKillerTimeRef.current) {
        setUiKillerTime(killerLeft);
        lastUiKillerTimeRef.current = killerLeft;
      }

      // 3. Spawning
      if (time - lastSpawnRef.current > config.spawnRate) {
        lastSpawnRef.current = time;
        
        let type: FallingObject['type'] = 'logo';
        const rand = Math.random();
        
        if (config.hasKillers && rand < 0.1) type = 'killer';
        else if (config.hasBoosters && rand < 0.2) type = 'booster';
        
        let width = OBJECT_SIZE;
        let height = OBJECT_SIZE;
        let icon = '';
        let bgColor: string | undefined = undefined;
        let image: HTMLImageElement | undefined = undefined;

        if (type === 'logo') {
          const brand = BRAND_LOGOS[Math.floor(Math.random() * BRAND_LOGOS.length)];
          icon = brand.name;
          bgColor = brand.fallbackColor;
          image = loadedImagesRef.current[brand.name];

          // Calculate Dimensions based on Image Aspect Ratio
          width = LOGO_MAX_WIDTH;
          height = LOGO_MAX_HEIGHT;
          
          if (image) {
            const ratio = image.naturalWidth / image.naturalHeight;
            // Fit within bounding box while preserving ratio
            if (ratio > 1) {
              // Wider than tall
              width = Math.min(LOGO_MAX_WIDTH, image.naturalWidth); 
              // Scale down if needed
              if (width > LOGO_MAX_WIDTH) width = LOGO_MAX_WIDTH;
              height = width / ratio;
            } else {
              // Taller than wide or square
              height = Math.min(LOGO_MAX_HEIGHT, image.naturalHeight);
              if (height > LOGO_MAX_HEIGHT) height = LOGO_MAX_HEIGHT;
              width = height * ratio;
            }
            // Additional check to prevent tiny images if ratio is extreme
            if (width < 30) width = 30; 
            if (height < 30) height = 30;
          }
        } else {
          if (type === 'booster') icon = BOOSTER_EMOJI;
          if (type === 'killer') icon = KILLER_EMOJI;
        }

        objectsRef.current.push({
          id: Date.now() + Math.random(),
          x: Math.random() * (CANVAS_WIDTH - width),
          y: -height,
          type,
          speed: config.baseSpeed + Math.random() * 2,
          width,
          height,
          icon,
          bgColor,
          image
        });
      }

      // 4. Update Physics
      const bagRect = {
        x: bagRef.current.x,
        y: CANVAS_HEIGHT - BAG_Y_OFFSET - BAG_HEIGHT,
        w: bagRef.current.width,
        h: BAG_HEIGHT
      };

      for (let i = objectsRef.current.length - 1; i >= 0; i--) {
        const obj = objectsRef.current[i];
        obj.y += obj.speed;

        const isColliding = 
          obj.x < bagRect.x + bagRect.w &&
          obj.x + obj.width > bagRect.x &&
          obj.y < bagRect.y + bagRect.h &&
          obj.y + obj.height > bagRect.y;

        if (isColliding) {
          objectsRef.current.splice(i, 1);
          if (obj.type === 'logo') {
            scoreRef.current += 10;
            setUiScore(scoreRef.current);
          } else if (obj.type === 'booster') {
            boosterUntilRef.current = Math.max(time, boosterUntilRef.current) + 5000;
          } else if (obj.type === 'killer') {
            killerUntilRef.current = Math.max(time, killerUntilRef.current) + 5000;
          }
          continue;
        }

        if (obj.y > CANVAS_HEIGHT) {
          objectsRef.current.splice(i, 1);
          if (obj.type === 'logo') {
             livesRef.current -= 1;
             setUiLives(livesRef.current);
             if (livesRef.current <= 0) {
               isGameOverRef.current = true;
               onGameOver(scoreRef.current);
               return; 
             }
          }
        }
      }

      // 5. Draw
      const gradient = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
      if (config.bgGradient.includes('180deg')) {
          if (levelRef.current === 1) { ctx.fillStyle = '#0f172a'; } 
          else if (levelRef.current === 2) { ctx.fillStyle = '#1e1b4b'; }
          else { ctx.fillStyle = '#4c0519'; }
      } else {
        ctx.fillStyle = '#000';
      }
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      // Draw Bag
      const bagX = bagRef.current.x;
      const bagW = bagRef.current.width;
      const bagH = BAG_HEIGHT;
      const bagY = CANVAS_HEIGHT - BAG_Y_OFFSET - bagH;

      ctx.beginPath();
      ctx.strokeStyle = '#9d174d';
      ctx.lineWidth = 12;
      ctx.lineCap = 'round';
      ctx.arc(bagX + bagW / 2, bagY + 10, bagW / 4, Math.PI, 0); 
      ctx.stroke();

      const bagGradient = ctx.createLinearGradient(bagX, bagY, bagX, bagY + bagH);
      bagGradient.addColorStop(0, '#f472b6'); 
      bagGradient.addColorStop(1, '#be185d'); 

      ctx.fillStyle = bagGradient;
      ctx.beginPath();
      const taper = 10;
      const radius = 15;
      ctx.moveTo(bagX, bagY); 
      ctx.lineTo(bagX + bagW, bagY); 
      ctx.quadraticCurveTo(bagX + bagW, bagY + bagH, bagX + bagW - taper - radius, bagY + bagH);
      ctx.lineTo(bagX + taper + radius, bagY + bagH); 
      ctx.quadraticCurveTo(bagX, bagY + bagH, bagX, bagY);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = 'rgba(255,255,255,0.3)';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(bagX + 15, bagY + 15);
      ctx.lineTo(bagX + 15, bagY + bagH - 15);
      ctx.lineTo(bagX + bagW - 15, bagY + bagH - 15);
      ctx.lineTo(bagX + bagW - 15, bagY + 15);
      ctx.stroke();
      ctx.setLineDash([]); 

      ctx.beginPath();
      ctx.strokeStyle = '#fbcfe8'; 
      ctx.lineWidth = 12;
      ctx.arc(bagX + bagW / 2, bagY + 10, bagW / 4, Math.PI, 0); 
      ctx.stroke();
      
      ctx.fillStyle = 'rgba(0,0,0,0.15)';
      ctx.font = 'bold 16px Fredoka';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText("SHOP", bagX + bagW/2, bagY + bagH/2 + 5);

      // Draw Objects
      objectsRef.current.forEach(obj => {
        if (obj.type === 'logo') {
          if (obj.image) {
            ctx.shadowBlur = 10;
            ctx.shadowColor = 'rgba(0,0,0,0.3)';
            // Draw image with its specific dimensions
            ctx.drawImage(obj.image, obj.x, obj.y, obj.width, obj.height);
            ctx.shadowBlur = 0;
          } else {
            // Fallback
            ctx.fillStyle = obj.bgColor || '#ccc';
            drawRoundedRect(ctx, obj.x, obj.y, obj.width, obj.height, 8);
            ctx.fill();
            ctx.strokeStyle = 'rgba(255,255,255,0.5)';
            ctx.lineWidth = 1;
            ctx.stroke();
            
            ctx.fillStyle = 'white';
            ctx.font = 'bold 20px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(obj.icon.charAt(0), obj.x + obj.width / 2, obj.y + obj.height / 2);
          }
        } else {
          ctx.font = '30px Arial';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = 'white';
          ctx.fillText(obj.icon, obj.x + obj.width / 2, obj.y + obj.height / 2);
        }
      });

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animationFrameId);
  }, [onGameOver]);

  return (
    <div className="relative w-full h-full flex flex-col items-center bg-black overflow-hidden">
      {/* HUD */}
      <div className="absolute top-0 left-0 w-full p-4 flex justify-between items-start z-10 text-white font-bold drop-shadow-md bg-gradient-to-b from-black/50 to-transparent">
        <div className="flex flex-col">
           <span className="text-sm text-slate-300">SCORE</span>
           <span className="text-2xl">{uiScore.toLocaleString()}</span>
        </div>
        <div className="flex flex-col items-center">
            <div className="text-2xl text-yellow-400 mb-1">{uiTime}s</div>
            <div className="text-xs uppercase tracking-widest opacity-80">Level {uiLevel}</div>
        </div>
        <div className="flex flex-col items-end">
           <span className="text-sm text-slate-300">LIVES</span>
           <div className="flex gap-1 text-xl">
             {[...Array(3)].map((_, i) => (
               <span key={i} className={i < uiLives ? 'opacity-100' : 'opacity-20 grayscale'}>❤️</span>
             ))}
           </div>
        </div>
      </div>

      {/* Active Effects HUD */}
      <div className="absolute top-24 left-4 flex flex-col gap-2 z-10 pointer-events-none">
        {uiBoosterTime > 0 && (
          <div className="bg-green-600/90 text-white px-3 py-1.5 rounded-full flex items-center gap-2 shadow-lg animate-pulse border border-green-400/50">
            <span className="text-lg">{BOOSTER_EMOJI}</span>
            <span className="font-bold font-mono text-sm">Bag x2 ({uiBoosterTime}s)</span>
          </div>
        )}
        {uiKillerTime > 0 && (
          <div className="bg-red-600/90 text-white px-3 py-1.5 rounded-full flex items-center gap-2 shadow-lg animate-pulse border border-red-400/50">
            <span className="text-lg">{KILLER_EMOJI}</span>
            <span className="font-bold font-mono text-sm">Bag /2 ({uiKillerTime}s)</span>
          </div>
        )}
      </div>

      {/* Level Transition Overlay */}
      {levelMessage && (
         <div className="absolute inset-0 flex items-center justify-center z-20 bg-black/50 backdrop-blur-sm animate-pulse">
            <h2 className="text-6xl font-bold text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.5)]">
              {levelMessage}
            </h2>
         </div>
      )}

      {/* Game Canvas */}
      <canvas
        ref={canvasRef}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        className="w-full h-full block touch-none"
        style={{ imageRendering: 'auto' }}
      />
      
      {/* Mobile Control Hint */}
      <div className="absolute bottom-4 text-white/30 text-xs text-center w-full pointer-events-none">
        Drag/Swipe to move bag
      </div>
    </div>
  );
};

export default GameEngine;