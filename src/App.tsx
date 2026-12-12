import { useRef, useEffect, useState, useCallback } from 'react';

interface PlanetData {
  name: string;
  color: string;
  diameter: string;
  distance: string;
  period: string;
  temp: string;
  moons: string;
  type: string;
  orbitRadius: number;
  size: number;
  speed: number;
  angle: number;
  screenX?: number;
  screenY?: number;
}

const initialPlanets: PlanetData[] = [
  {
    name: 'Меркурий',
    color: '#b5b5b5',
    diameter: '4 879 км',
    distance: '57.9 млн км',
    period: '88 дней',
    temp: 'от -180°C до +430°C',
    moons: '0',
    type: 'Скалистая планета',
    orbitRadius: 60,
    size: 4,
    speed: 4.15,
    angle: Math.random() * Math.PI * 2,
  },
  {
    name: 'Венера',
    color: '#e8cda0',
    diameter: '12 104 км',
    distance: '108.2 млн км',
    period: '225 дней',
    temp: '+462°C',
    moons: '0',
    type: 'Скалистая планета',
    orbitRadius: 95,
    size: 7,
    speed: 1.62,
    angle: Math.random() * Math.PI * 2,
  },
  {
    name: 'Земля',
    color: '#4da6ff',
    diameter: '12 756 км',
    distance: '149.6 млн км',
    period: '365.25 дней',
    temp: 'от -89°C до +57°C',
    moons: '1',
    type: 'Скалистая планета',
    orbitRadius: 130,
    size: 7.5,
    speed: 1.0,
    angle: Math.random() * Math.PI * 2,
  },
  {
    name: 'Марс',
    color: '#e07040',
    diameter: '6 792 км',
    distance: '227.9 млн км',
    period: '687 дней',
    temp: 'от -140°C до +20°C',
    moons: '2',
    type: 'Скалистая планета',
    orbitRadius: 170,
    size: 5.5,
    speed: 0.53,
    angle: Math.random() * Math.PI * 2,
  },
  {
    name: 'Юпитер',
    color: '#d4a574',
    diameter: '142 984 км',
    distance: '778.6 млн км',
    period: '11.86 лет',
    temp: '-110°C',
    moons: '95',
    type: 'Газовый гигант',
    orbitRadius: 230,
    size: 18,
    speed: 0.084,
    angle: Math.random() * Math.PI * 2,
  },
  {
    name: 'Сатурн',
    color: '#f0d890',
    diameter: '120 536 км',
    distance: '1 433.5 млн км',
    period: '29.46 лет',
    temp: '-140°C',
    moons: '146',
    type: 'Газовый гигант',
    orbitRadius: 290,
    size: 15,
    speed: 0.034,
    angle: Math.random() * Math.PI * 2,
  },
  {
    name: 'Уран',
    color: '#7de8e8',
    diameter: '51 118 км',
    distance: '2 872.5 млн км',
    period: '84.01 лет',
    temp: '-195°C',
    moons: '28',
    type: 'Ледяной гигант',
    orbitRadius: 345,
    size: 11,
    speed: 0.012,
    angle: Math.random() * Math.PI * 2,
  },
  {
    name: 'Нептун',
    color: '#4466ff',
    diameter: '49 528 км',
    distance: '4 495.1 млн км',
    period: '164.8 лет',
    temp: '-200°C',
    moons: '16',
    type: 'Ледяной гигант',
    orbitRadius: 395,
    size: 10.5,
    speed: 0.006,
    angle: Math.random() * Math.PI * 2,
  },
];

interface Star {
  x: number;
  y: number;
  size: number;
  brightness: number;
  twinkleSpeed: number;
}

function lightenColor(hex: string, percent: number): string {
  const num = parseInt(hex.replace('#', ''), 16);
  const r = Math.min(255, (num >> 16) + percent);
  const g = Math.min(255, ((num >> 8) & 0x00ff) + percent);
  const b = Math.min(255, (num & 0x0000ff) + percent);
  return `rgb(${r},${g},${b})`;
}

function darkenColor(hex: string, percent: number): string {
  const num = parseInt(hex.replace('#', ''), 16);
  const r = Math.max(0, (num >> 16) - percent);
  const g = Math.max(0, ((num >> 8) & 0x00ff) - percent);
  const b = Math.max(0, (num & 0x0000ff) - percent);
  return `rgb(${r},${g},${b})`;
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const planetsRef = useRef<PlanetData[]>(JSON.parse(JSON.stringify(initialPlanets)));
  const starsRef = useRef<Star[]>([]);
  const animFrameRef = useRef<number>(0);
  const timeRef = useRef(0);
  const isPlayingRef = useRef(true);
  const speedRef = useRef(1);
  const selectedRef = useRef<PlanetData | null>(null);
  const hoveredRef = useRef<PlanetData | null>(null);
  const dimensionsRef = useRef({ width: 0, height: 0, centerX: 0, centerY: 0, scale: 1 });

  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [selectedPlanet, setSelectedPlanet] = useState<PlanetData | null>(null);
  const [hoveredPlanetName, setHoveredPlanetName] = useState<string | null>(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });

  // Sync refs with state
  useEffect(() => { isPlayingRef.current = isPlaying; }, [isPlaying]);
  useEffect(() => { speedRef.current = speed; }, [speed]);
  useEffect(() => { selectedRef.current = selectedPlanet; }, [selectedPlanet]);

  const generateStars = useCallback((w: number, h: number) => {
    const stars: Star[] = [];
    for (let i = 0; i < 300; i++) {
      stars.push({
        x: Math.random() * w,
        y: Math.random() * h,
        size: Math.random() * 1.5 + 0.5,
        brightness: Math.random() * 0.5 + 0.5,
        twinkleSpeed: Math.random() * 0.02 + 0.005,
      });
    }
    starsRef.current = stars;
  }, []);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width, height, centerX, centerY, scale } = dimensionsRef.current;
    const planets = planetsRef.current;
    const time = timeRef.current;
    const isPlaying = isPlayingRef.current;
    const speedMult = speedRef.current;
    const selected = selectedRef.current;
    const hovered = hoveredRef.current;

    ctx.clearRect(0, 0, width, height);

    // Background
    const bgGrad = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, Math.max(width, height) * 0.7);
    bgGrad.addColorStop(0, '#0a0a2e');
    bgGrad.addColorStop(1, '#000005');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Stars
    starsRef.current.forEach((star) => {
      const twinkle = Math.sin(time * star.twinkleSpeed * 60) * 0.3 + 0.7;
      const alpha = star.brightness * twinkle;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
      ctx.fill();
    });

    // Orbits
    planets.forEach((planet) => {
      ctx.beginPath();
      ctx.arc(centerX, centerY, planet.orbitRadius * scale, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.lineWidth = 1;
      ctx.stroke();
    });

    // Sun glow
    const sunGlow = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, 50 * scale);
    sunGlow.addColorStop(0, 'rgba(255, 255, 200, 1)');
    sunGlow.addColorStop(0.3, 'rgba(255, 200, 50, 0.8)');
    sunGlow.addColorStop(0.6, 'rgba(255, 150, 0, 0.3)');
    sunGlow.addColorStop(1, 'rgba(255, 100, 0, 0)');
    ctx.beginPath();
    ctx.arc(centerX, centerY, 50 * scale, 0, Math.PI * 2);
    ctx.fillStyle = sunGlow;
    ctx.fill();

    // Sun core
    const sunCore = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, 22 * scale);
    sunCore.addColorStop(0, '#ffffff');
    sunCore.addColorStop(0.4, '#fff5d0');
    sunCore.addColorStop(0.8, '#ffcc00');
    sunCore.addColorStop(1, '#ff8800');
    ctx.beginPath();
    ctx.arc(centerX, centerY, 22 * scale, 0, Math.PI * 2);
    ctx.fillStyle = sunCore;
    ctx.fill();

    // Sun rays
    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.rotate(time * 0.1);
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2;
      const rayLen = (30 + Math.sin(time * 2 + i) * 5) * scale;
      ctx.beginPath();
      ctx.moveTo(Math.cos(angle) * 22 * scale, Math.sin(angle) * 22 * scale);
      ctx.lineTo(Math.cos(angle) * rayLen, Math.sin(angle) * rayLen);
      ctx.strokeStyle = `rgba(255, 200, 50, ${0.3 + Math.sin(time * 3 + i) * 0.15})`;
      ctx.lineWidth = 2 * scale;
      ctx.stroke();
    }
    ctx.restore();

    // Planets
    planets.forEach((planet) => {
      if (isPlaying) {
        planet.angle += planet.speed * 0.01 * speedMult;
      }

      const x = centerX + Math.cos(planet.angle) * planet.orbitRadius * scale;
      const y = centerY + Math.sin(planet.angle) * planet.orbitRadius * scale;
      planet.screenX = x;
      planet.screenY = y;

      const displaySize = planet.size * scale;

      // Glow
      const glowGrad = ctx.createRadialGradient(x, y, 0, x, y, displaySize * 2.5);
      glowGrad.addColorStop(0, planet.color + '40');
      glowGrad.addColorStop(1, 'transparent');
      ctx.beginPath();
      ctx.arc(x, y, displaySize * 2.5, 0, Math.PI * 2);
      ctx.fillStyle = glowGrad;
      ctx.fill();

      // Body
      const bodyGrad = ctx.createRadialGradient(
        x - displaySize * 0.3, y - displaySize * 0.3, 0,
        x, y, displaySize
      );
      bodyGrad.addColorStop(0, lightenColor(planet.color, 40));
      bodyGrad.addColorStop(0.7, planet.color);
      bodyGrad.addColorStop(1, darkenColor(planet.color, 40));
      ctx.beginPath();
      ctx.arc(x, y, displaySize, 0, Math.PI * 2);
      ctx.fillStyle = bodyGrad;
      ctx.fill();

      // Saturn rings
      if (planet.name === 'Сатурн') {
        ctx.beginPath();
        ctx.ellipse(x, y, displaySize * 2.2, displaySize * 0.5, 0.3, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(240, 216, 144, 0.6)';
        ctx.lineWidth = 2.5 * scale;
        ctx.stroke();

        ctx.beginPath();
        ctx.ellipse(x, y, displaySize * 1.8, displaySize * 0.4, 0.3, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(240, 216, 144, 0.4)';
        ctx.lineWidth = 1.5 * scale;
        ctx.stroke();
      }

      // Selection/hover highlight
      if (planet === selected || planet === hovered) {
        ctx.beginPath();
        ctx.arc(x, y, displaySize + 4 * scale, 0, Math.PI * 2);
        ctx.strokeStyle = planet === selected ? '#ffd700' : 'rgba(255, 255, 255, 0.5)';
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Label
      if (planet === hovered || planet === selected) {
        ctx.font = `${Math.max(11, 11 * scale)}px Segoe UI, sans-serif`;
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.fillText(planet.name, x, y - displaySize - 10 * scale);
      }
    });

    if (isPlaying) {
      timeRef.current += 0.016 * speedMult;
    }

    animFrameRef.current = requestAnimationFrame(draw);
  }, []);

  // Setup canvas and animation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      const w = canvas.offsetWidth;
      const h = canvas.offsetHeight;
      canvas.width = w;
      canvas.height = h;
      const minDim = Math.min(w, h);
      dimensionsRef.current = {
        width: w,
        height: h,
        centerX: w / 2,
        centerY: h / 2,
        scale: minDim / 900,
      };
      generateStars(w, h);
    };

    resize();
    window.addEventListener('resize', resize);
    animFrameRef.current = requestAnimationFrame(draw);

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animFrameRef.current);
    };
  }, [draw, generateStars]);

  const getPlanetAtPosition = useCallback((mx: number, my: number): PlanetData | null => {
    const planets = planetsRef.current;
    const { scale } = dimensionsRef.current;
    for (let i = planets.length - 1; i >= 0; i--) {
      const p = planets[i];
      if (p.screenX === undefined || p.screenY === undefined) continue;
      const dx = mx - p.screenX;
      const dy = my - p.screenY;
      const hitRadius = Math.max(p.size * scale + 8, 15);
      if (dx * dx + dy * dy < hitRadius * hitRadius) {
        return p;
      }
    }
    return null;
  }, []);

  const handleCanvasClick = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const planet = getPlanetAtPosition(mx, my);
    if (planet) {
      setSelectedPlanet({ ...planet });
    }
  }, [getPlanetAtPosition]);

  const handleCanvasMouseMove = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const planet = getPlanetAtPosition(mx, my);

    hoveredRef.current = planet;
    if (canvasRef.current) {
      canvasRef.current.style.cursor = planet ? 'pointer' : 'default';
    }

    if (planet) {
      setHoveredPlanetName(planet.name);
      setTooltipPos({ x: e.clientX + 15, y: e.clientY - 10 });
    } else {
      setHoveredPlanetName(null);
    }
  }, [getPlanetAtPosition]);

  const handleReset = useCallback(() => {
    planetsRef.current.forEach((planet) => {
      planet.angle = Math.random() * Math.PI * 2;
    });
    timeRef.current = 0;
  }, []);

  const handleLegendClick = useCallback((name: string) => {
    const planet = planetsRef.current.find((p) => p.name === name);
    if (planet) {
      setSelectedPlanet({ ...planet });
    }
  }, []);

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-[#000011] text-white">
      {/* Header */}
      <header className="text-center py-3 px-5 bg-gradient-to-b from-[#0a0a2e] to-[#000011] border-b border-[#1a1a4e] z-10 shrink-0">
        <h1
          className="text-xl md:text-2xl font-bold tracking-widest"
          style={{
            background: 'linear-gradient(90deg, #ffd700, #ff8c00, #ffd700)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          ☀ СОЛНЕЧНАЯ СИСТЕМА
        </h1>
      </header>

      {/* Main area */}
      <div className="relative flex-1 overflow-hidden">
        <canvas
          ref={canvasRef}
          className="w-full h-full"
          onClick={handleCanvasClick}
          onMouseMove={handleCanvasMouseMove}
        />

        {/* Legend */}
        <div className="absolute top-4 left-4 bg-[rgba(10,10,50,0.85)] border border-[#2a2a6e] rounded-xl p-4 backdrop-blur-md z-10 hidden md:block">
          <h3 className="text-xs text-[#8888cc] uppercase tracking-wider mb-2.5">Планеты</h3>
          {initialPlanets.map((planet) => (
            <div
              key={planet.name}
              className="flex items-center gap-2 py-1 cursor-pointer hover:opacity-80 transition-opacity"
              onClick={() => handleLegendClick(planet.name)}
            >
              <div
                className="w-2.5 h-2.5 rounded-full"
                style={{ background: planet.color, boxShadow: `0 0 4px ${planet.color}` }}
              />
              <span className="text-xs text-[#ccccff]">{planet.name}</span>
            </div>
          ))}
        </div>

        {/* Info Panel */}
        {selectedPlanet && (
          <div
            className="absolute top-5 right-5 w-80 bg-[rgba(10,10,50,0.92)] border border-[#2a2a6e] rounded-2xl p-6 backdrop-blur-md z-20 animate-slide-in"
            style={{ boxShadow: '0 0 30px rgba(50, 50, 150, 0.3)' }}
          >
            <button
              className="absolute top-3 right-4 text-gray-400 hover:text-white text-2xl transition-colors bg-transparent border-none cursor-pointer"
              onClick={() => setSelectedPlanet(null)}
            >
              &times;
            </button>
            <div
              className="w-16 h-16 rounded-full mx-auto mb-4"
              style={{
                background: `radial-gradient(circle at 35% 35%, ${lightenColor(selectedPlanet.color, 50)}, ${selectedPlanet.color}, ${darkenColor(selectedPlanet.color, 50)})`,
                boxShadow: `0 0 20px rgba(255,255,255,0.2)`,
              }}
            />
            <h2 className="text-center text-2xl font-bold mb-5 text-[#ffd700]">{selectedPlanet.name}</h2>
            {[
              { label: 'Диаметр', value: selectedPlanet.diameter },
              { label: 'Расстояние от Солнца', value: selectedPlanet.distance },
              { label: 'Орбитальный период', value: selectedPlanet.period },
              { label: 'Температура поверхности', value: selectedPlanet.temp },
              { label: 'Количество спутников', value: selectedPlanet.moons },
              { label: 'Тип', value: selectedPlanet.type },
            ].map((row) => (
              <div key={row.label} className="flex justify-between py-2.5 border-b border-white/[0.08] last:border-b-0">
                <span className="text-[#8888cc] text-xs uppercase tracking-wider">{row.label}</span>
                <span className="text-white text-sm font-semibold text-right">{row.value}</span>
              </div>
            ))}
          </div>
        )}

        {/* Tooltip */}
        {hoveredPlanetName && !selectedPlanet && (
          <div
            className="fixed bg-[rgba(10,10,50,0.95)] border border-[#4a4a8e] rounded-lg px-3 py-1.5 text-xs pointer-events-none z-30 whitespace-nowrap"
            style={{ left: tooltipPos.x, top: tooltipPos.y }}
          >
            {hoveredPlanetName}
          </div>
        )}

        {/* Controls */}
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex items-center gap-4 bg-[rgba(10,10,50,0.9)] border border-[#2a2a6e] rounded-full px-7 py-3 backdrop-blur-md z-20">
          <button
            className={`w-10 h-10 rounded-full border-2 flex items-center justify-center text-lg cursor-pointer transition-all bg-transparent ${
              !isPlaying ? 'bg-[#3a3a9e] border-[#7a7abe]' : 'border-[#4a4a8e] text-white hover:bg-[#2a2a6e] hover:border-[#6a6aae]'
            }`}
            onClick={() => setIsPlaying(!isPlaying)}
            title={isPlaying ? 'Пауза' : 'Воспроизведение'}
          >
            {isPlaying ? '⏸' : '▶'}
          </button>
          <button
            className="w-10 h-10 rounded-full border-2 border-[#4a4a8e] text-white flex items-center justify-center text-lg cursor-pointer transition-all bg-transparent hover:bg-[#2a2a6e] hover:border-[#6a6aae]"
            onClick={handleReset}
            title="Сброс"
          >
            ↺
          </button>
          <div className="flex items-center gap-2.5">
            <label className="text-[#8888cc] text-xs uppercase tracking-wider">Скорость</label>
            <input
              type="range"
              min="0.1"
              max="10"
              step="0.1"
              value={speed}
              onChange={(e) => setSpeed(parseFloat(e.target.value))}
              className="w-20 md:w-30"
            />
            <span className="text-[#ffd700] text-sm min-w-[35px] text-center">{speed.toFixed(1)}×</span>
          </div>
        </div>
      </div>
    </div>
  );
}
