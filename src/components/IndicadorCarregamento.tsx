interface IndicadorCarregamentoProps {
  message?: string;
  subMessage?: string;
  compact?: boolean;
}

// Caminhos matemáticos de engrenamento involuto com tolerância precisa
const GEAR_1_PATH =
  'M 136.96 95.68 L 142.55 94.40 L 148.16 93.27 L 149.57 96.28 L 145.10 99.86 L 140.55 103.34 L 142.75 111.50 L 148.43 112.21 L 154.09 113.06 L 154.39 116.37 L 148.97 118.21 L 143.50 119.92 L 142.78 128.34 L 147.88 130.95 L 152.90 133.69 L 152.05 136.90 L 146.33 136.78 L 140.60 136.51 L 137.04 144.18 L 140.94 148.38 L 144.73 152.67 L 142.83 155.40 L 137.49 153.32 L 132.21 151.11 L 126.24 157.10 L 128.46 162.38 L 130.56 167.71 L 127.84 169.62 L 123.53 165.85 L 119.32 161.96 L 111.66 165.55 L 111.95 171.27 L 112.09 176.99 L 108.89 177.86 L 106.13 172.84 L 103.50 167.75 L 95.08 168.50 L 93.39 173.98 L 91.57 179.40 L 88.26 179.12 L 87.39 173.46 L 86.66 167.78 L 78.49 165.60 L 75.03 170.17 L 71.46 174.65 L 68.45 173.25 L 69.56 167.63 L 70.82 162.04 L 63.89 157.21 L 59.07 160.32 L 54.19 163.30 L 51.84 160.95 L 54.80 156.06 L 57.90 151.24 L 53.04 144.32 L 47.45 145.60 L 41.84 146.73 L 40.43 143.72 L 44.90 140.14 L 49.45 136.66 L 47.25 128.50 L 41.57 127.79 L 35.91 126.94 L 35.61 123.63 L 41.03 121.79 L 46.50 120.08 L 47.22 111.66 L 42.12 109.05 L 37.10 106.31 L 37.95 103.10 L 43.67 103.22 L 49.40 103.49 L 52.96 95.82 L 49.06 91.62 L 45.27 87.33 L 47.17 84.60 L 52.51 86.68 L 57.79 88.89 L 63.76 82.90 L 61.54 77.62 L 59.44 72.29 L 62.16 70.38 L 66.47 74.15 L 70.68 78.04 L 78.34 74.45 L 78.05 68.73 L 77.91 63.01 L 81.11 62.14 L 83.87 67.16 L 86.50 72.25 L 94.92 71.50 L 96.61 66.02 L 98.43 60.60 L 101.74 60.88 L 102.61 66.54 L 103.34 72.22 L 111.51 74.40 L 114.97 69.83 L 118.54 65.35 L 121.55 66.75 L 120.44 72.37 L 119.18 77.96 L 126.11 82.79 L 130.93 79.68 L 135.81 76.70 L 138.16 79.05 L 135.20 83.94 L 132.10 88.76 Z';

const GEAR_2_PATH =
  'M 146.55 88.64 L 141.38 91.09 L 136.07 93.26 L 134.08 90.42 L 137.92 86.16 L 141.97 82.13 L 139.23 74.65 L 133.54 74.19 L 127.85 73.41 L 127.55 69.95 L 133.00 68.19 L 138.53 66.72 L 139.90 58.88 L 135.19 55.63 L 130.66 52.12 L 132.12 48.96 L 137.73 50.16 L 143.25 51.66 L 148.36 45.55 L 145.91 40.38 L 143.74 35.07 L 146.58 33.08 L 150.84 36.92 L 154.87 40.97 L 162.35 38.23 L 162.81 32.54 L 163.59 26.85 L 167.05 26.55 L 168.81 32.00 L 170.28 37.53 L 178.12 38.90 L 181.37 34.19 L 184.88 29.66 L 188.04 31.12 L 186.84 36.73 L 185.34 42.25 L 191.45 47.36 L 196.62 44.91 L 201.93 42.74 L 203.92 45.58 L 200.08 49.84 L 196.03 53.87 L 198.77 61.35 L 204.46 61.81 L 210.15 62.59 L 210.45 66.05 L 205.00 67.81 L 199.47 69.28 L 198.10 77.12 L 202.81 80.37 L 207.34 83.88 L 205.88 87.04 L 200.27 85.84 L 194.75 84.34 L 189.64 90.45 L 192.09 95.62 L 194.26 100.93 L 191.42 102.92 L 187.16 99.08 L 183.13 95.03 L 175.65 97.77 L 175.19 103.46 L 174.41 109.15 L 170.95 109.45 L 169.19 104.00 L 167.72 98.47 L 159.88 97.10 L 156.63 101.81 L 153.12 106.34 L 149.96 104.88 L 151.16 99.27 L 152.66 93.75 Z';

export default function IndicadorCarregamento({
  message = 'Sincronizando',
  subMessage = 'Conectando ao banco de dados',
  compact = false,
}: IndicadorCarregamentoProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center select-none ${compact ? 'gap-2 py-3' : 'gap-4 py-8'}`}
    >
      {/* Conjunto Mecânico de Engrenagens Duplas (Dual Gears) */}
      <div className="relative flex items-center justify-center">
        {/* Glow de fundo industrial sutil */}
        <div className="absolute inset-0 bg-indigo-950/20 rounded-full blur-2xl pointer-events-none scale-75" />

        <div className={`${compact ? 'w-36 h-28' : 'w-52 h-40'} flex items-center justify-center`}>
          <svg
            viewBox="0 0 260 190"
            className="w-full h-full drop-shadow-[0_10px_25px_rgba(0,0,0,0.85)]"
          >
            <defs>
              {/* Gradiente de Aço Titânio Usinado - Engrenagem Principal */}
              <linearGradient id="austenGearMainGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#52525B" />
                <stop offset="30%" stopColor="#27272A" />
                <stop offset="70%" stopColor="#18181B" />
                <stop offset="100%" stopColor="#3F3F46" />
              </linearGradient>

              {/* Gradiente de Aço Inox Escuro - Pinhão Secundário */}
              <linearGradient id="austenGearPinionGrad" x1="100%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#71717A" />
                <stop offset="45%" stopColor="#27272A" />
                <stop offset="100%" stopColor="#18181B" />
              </linearGradient>

              {/* Cubo Austen Indigo */}
              <radialGradient id="austenHubRedGrad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#6366F1" stopOpacity="0.9" />
                <stop offset="65%" stopColor="#3730A3" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#1E1B4B" stopOpacity="1" />
              </radialGradient>
            </defs>

            {/* 1. ENGRENAGEM PRINCIPAL (MOTRIZ / GRANDE - 18 DENTES, DESIGN INDUSTRIAL DE 6 ALÍVIOS) */}
            <g className="anim-gear-main">
              <path
                d={GEAR_1_PATH}
                fill="url(#austenGearMainGrad)"
                stroke="#71717A"
                strokeWidth="1.2"
              />
              <circle cx="95" cy="120" r="44" fill="#11141C" stroke="#27272A" strokeWidth="1.5" />
              <circle cx="95" cy="94" r="7" fill="#07090E" stroke="#3F3F46" strokeWidth="1" />
              <circle cx="117.5" cy="107" r="7" fill="#07090E" stroke="#3F3F46" strokeWidth="1" />
              <circle cx="117.5" cy="133" r="7" fill="#07090E" stroke="#3F3F46" strokeWidth="1" />
              <circle cx="95" cy="146" r="7" fill="#07090E" stroke="#3F3F46" strokeWidth="1" />
              <circle cx="72.5" cy="133" r="7" fill="#07090E" stroke="#3F3F46" strokeWidth="1" />
              <circle cx="72.5" cy="107" r="7" fill="#07090E" stroke="#3F3F46" strokeWidth="1" />
              <circle cx="95" cy="120" r="16" fill="#18181B" stroke="#6366F1" strokeWidth="2" />
              <circle cx="95" cy="120" r="8" fill="#27272A" stroke="#52525B" strokeWidth="1.2" />
              <circle cx="95" cy="120" r="3.5" fill="#07090E" stroke="#3F3F46" strokeWidth="0.8" />
            </g>

            {/* 2. ENGRENAGEM SECUNDÁRIA (PINHÃO - 12 DENTES, DESIGN RADIAL COM 4 JANELAS FRESADAS) */}
            <g className="anim-gear-pinion">
              <path
                d={GEAR_2_PATH}
                fill="url(#austenGearPinionGrad)"
                stroke="#A1A1AA"
                strokeWidth="1.2"
              />
              <circle cx="169" cy="68" r="28" fill="#0F131C" stroke="#3F3F46" strokeWidth="1.5" />
              <path
                d="M 169 51 L 178 58 L 173 60 L 169 57 Z"
                fill="#07090E"
                stroke="#52525B"
                strokeWidth="0.8"
              />
              <path
                d="M 186 68 L 179 77 L 177 72 L 180 68 Z"
                fill="#07090E"
                stroke="#52525B"
                strokeWidth="0.8"
              />
              <path
                d="M 169 85 L 160 78 L 165 76 L 169 79 Z"
                fill="#07090E"
                stroke="#52525B"
                strokeWidth="0.8"
              />
              <path
                d="M 152 68 L 159 59 L 161 64 L 158 68 Z"
                fill="#07090E"
                stroke="#52525B"
                strokeWidth="0.8"
              />
              <circle
                cx="169"
                cy="68"
                r="12"
                fill="url(#austenHubRedGrad)"
                stroke="#ffffff"
                strokeWidth="1"
              />
              <circle cx="169" cy="68" r="5" fill="#07090E" stroke="#6366F1" strokeWidth="1.2" />
            </g>
          </svg>
        </div>
      </div>

      {/* Mensagem e Status de Telemetria */}
      <div className="flex flex-col items-center gap-1 z-10">
        <h3 className="text-sm font-bold font-sans text-[#182026] tracking-tight flex items-center justify-center gap-0.5">
          {message}
          <span className="dot-1 text-[#818CF8]">.</span>
          <span className="dot-2 text-[#818CF8]">.</span>
          <span className="dot-3 text-[#818CF8]">.</span>
        </h3>

        <p className="text-[11px] text-[#64748B] font-sans tracking-wide flex items-center gap-1.5">
          {subMessage}
        </p>
      </div>
    </div>
  );
}
