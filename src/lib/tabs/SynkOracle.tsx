import { useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import CrystalPrism from "./CrystalPrism";
import { useSYNK } from "../Store";
import { cn } from "../utils";
import { Share2, Download, RefreshCw, Hexagon } from "lucide-react";

interface OracleQuote {
  track: string;
  category: 'DEBT_MANAGEMENT' | 'ACADEMIC_PRESSURE' | 'SOCIAL_ANXIETY' | 'CAREER_AMBITION';
  status: 'GREAT_LUCK' | 'STABLE' | 'CAUTION';
  kr: string;
  tc: string;
  en: string;
  keyword: string;
  advice: string;
}

const ORACLE_DB: OracleQuote[] = [
  {
    track: "Supernova",
    category: "CAREER_AMBITION",
    status: "GREAT_LUCK",
    kr: "나는 내 모든 걸 걸고 너에게로 가고 있어",
    tc: "我正賭上我的一切。向著你奔馳而去。",
    en: "I am staking everything I have, sprinting towards you.",
    keyword: "VELOCITY",
    advice: "當你決定賭上一切時，對手就已經輸了。保持你的瞬發力。"
  },
  {
    track: "Supernova",
    category: "DEBT_MANAGEMENT",
    status: "STABLE",
    kr: "다시 태어난 것 같아, 숨이 멎을 듯한 기분",
    tc: "宛如重生一般，令人窒息的悸動。",
    en: "A sensation of rebirth, a breath-stopping frequency.",
    keyword: "REBIRTH",
    advice: "你的帳目正在重新排列。別害怕短暫的停頓，宇宙正為你騰出更廣闊的星際銀行。"
  },
  {
    track: "Next Level",
    category: "CAREER_AMBITION",
    status: "GREAT_LUCK",
    kr: "절대로 뒤를 돌아보지 마",
    tc: "絕對不要回頭看。",
    en: "Never, ever look back.",
    keyword: "ASCENSION",
    advice: "既然已經踏上 Next Level，就別再留戀平庸的影子。未來在你前方瘋狂加速。"
  },
  {
    track: "Drama",
    category: "SOCIAL_ANXIETY",
    status: "GREAT_LUCK",
    kr: "I'm the Drama",
    tc: "我就是 Drama 本身。",
    en: "I'm the total Drama.",
    keyword: "PROTAGONIST",
    advice: "既然生活是一場戲，你必須是那個讓收視率飆升的主角。盡情綻放，不要為任何人的目光而收斂。"
  },
  {
    track: "Armageddon",
    category: "DEBT_MANAGEMENT",
    status: "CAUTION",
    kr: "끝이 아닌 새로운 시작",
    tc: "這不是終結，而是嶄新的起始。",
    en: "Not an ending, but a new genesis.",
    keyword: "GENESIS",
    advice: "重創之後必有重生。清理舊帳，你的財務末日正是新紀元的黎明。"
  },
  {
    track: "Savage",
    category: "SOCIAL_ANXIETY",
    status: "CAUTION",
    kr: "나의 아우라, I'm the Savage",
    tc: "我的氣場，我是 Savage。",
    en: "My aura, I'm the Savage.",
    keyword: "DOMINANCE",
    advice: "如果你的氣場讓人感到威脅，那是他們的問題。別為了合群而收縮你的翅膀。"
  },
  {
    track: "Lucid Dream",
    category: "ACADEMIC_PRESSURE",
    status: "STABLE",
    kr: "마치 꿈을 꾸는 것 같아",
    tc: "就如同進入了一場夢境。",
    en: "It feels just like traversing a dream.",
    keyword: "LUCIDITY",
    advice: "清晰的頭腦只屬於那些睡得夠好的人。不要熬夜到天亮，答案往往隱藏在最深層的呼吸中。"
  },
  {
    track: "Whiplash",
    category: "CAREER_AMBITION",
    status: "GREAT_LUCK",
    kr: "Whiplash, break it down",
    tc: "打破一切限制。",
    en: "Whiplash, break it down completely.",
    keyword: "DISRUPTION",
    advice: "常規是用來打破的。你的反骨正是你通往頂峰的階梯。"
  },
  {
    track: "Welcome To My World",
    category: "SOCIAL_ANXIETY",
    status: "STABLE",
    kr: "Welcome to my world",
    tc: "歡迎來到我的世界。",
    en: "Welcome to my private sanctuary.",
    keyword: "SANCTUARY",
    advice: "不必去融入別人的嘈雜。邀請真正懂得的人進入你的頻率，那才是最高級別的社交。"
  },
  {
    track: "Spicy",
    category: "CAREER_AMBITION",
    status: "GREAT_LUCK",
    kr: "Too spicy for your heart",
    tc: "對你的心臟來說太過火辣。",
    en: "A intensity too spicy for your heart to handle.",
    keyword: "INTENSITY",
    advice: "如果你讓別人感到不適，那是因為你能量滿溢。保持這種高度的熱情，讓平庸者望塵莫及。"
  }
];

export default function SynkOracle() {
  const { bias } = useSYNK();
  const [phase, setPhase] = useState<'prism' | 'result'>('prism');
  const [result, setResult] = useState<OracleQuote | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  const handleShatter = () => {
    // Pick a random result
    const randomIndex = Math.floor(Math.random() * ORACLE_DB.length);
    setResult(ORACLE_DB[randomIndex]);
    setPhase('result');
  };

  const handleReset = () => {
    setPhase('prism');
    setResult(null);
  };

  const getStatusColor = (status?: string) => {
    switch(status) {
      case 'GREAT_LUCK': return 'text-synk-blue';
      case 'STABLE': return 'text-green-400';
      case 'CAUTION': return 'text-synk-pink';
      default: return 'text-white';
    }
  };

  return (
    <div className="w-full h-full flex flex-col p-6 md:p-14 pb-32 overflow-y-auto no-scrollbar overflow-x-hidden">
      <div className="max-w-6xl mx-auto w-full flex flex-col items-center gap-12 md:gap-16">
        
        <header className="w-full flex flex-col items-center text-center gap-4 border-b border-synk-border pb-8 md:pb-10">
          <h1 className="high-fashion-header text-4xl sm:text-6xl md:text-8xl leading-tight md:leading-none px-4">SYNK_ORACLE</h1>
          <div className="flex items-center gap-4 text-[9px] md:text-[12px] tracking-[0.4em] md:tracking-[0.6em] text-white/40 uppercase font-light">
             <span>DIVINATION_PROTOCOL</span>
             <span className="w-1.5 h-1.5 rounded-full bg-synk-lavender animate-pulse" />
             <span className="font-zh-serif">靈魂神諭</span>
          </div>
        </header>

        <AnimatePresence mode="wait">
          {phase === 'prism' ? (
            <motion.div
              key="prism"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.1, filter: "blur(20px)" }}
              className="flex flex-col items-center gap-12 w-full max-w-3xl"
            >
              <div className="flex flex-col items-center gap-6">
                <p className="text-[12px] md:text-[14px] text-white/60 tracking-[0.4em] uppercase font-serif italic text-center max-w-sm md:max-w-md leading-relaxed px-4">
                  Focus your consciousness on the crystal prism. <br/>
                  <span className="text-synk-lavender">Shake vertically (仿效神社求籤)</span> to manifest your digital oracle.
                </p>
                <div className="flex gap-2">
                   {['NEO', 'KWANGYA', 'REALITY'].map(t => (
                      <span key={t} className="text-[8px] px-2 py-0.5 border border-white/10 text-white/20 tracking-widest">{t}</span>
                   ))}
                </div>
              </div>

              <div className="relative w-full aspect-square md:aspect-video flex items-center justify-center">
                 <CrystalPrism onShatter={handleShatter} />
                 <motion.div 
                   animate={{ opacity: [0.1, 0.3, 0.1] }}
                   transition={{ duration: 4, repeat: Infinity }}
                   className="absolute inset-0 bg-gradient-to-t from-synk-lavender/5 to-transparent pointer-events-none" 
                 />
              </div>
              
              <div className="flex flex-col items-center gap-2 opacity-30">
                 <Hexagon className="w-6 h-6 animate-spin-slow" />
                 <span className="text-[8px] tracking-[0.5em] uppercase">Pending_Transmission</span>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center gap-12 w-full max-w-4xl"
            >
               {/* Editorial Card */}
               <div 
                 ref={cardRef}
                 className="relative w-full bg-[#0a0a0a] border border-white/10 p-8 md:p-16 flex flex-col md:flex-row gap-12 md:gap-20 shadow-[0_50px_100px_rgba(0,0,0,0.5)] overflow-hidden"
               >
                  {/* Watermark */}
                  <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                     <span className="text-[80px] font-serif leading-none tracking-tighter">SYNK</span>
                  </div>

                  {/* Left Column: Language Split (70/30 Style) */}
                  <div className="flex-1 flex flex-col gap-10 border-r border-white/5 pr-0 md:pr-12 md:border-r">
                     <div className="flex flex-col gap-2">
                        <span className="text-[10px] uppercase tracking-[0.5em] text-synk-lavender font-bold">THE_LYRIC_RESONANCE</span>
                        <div className="flex items-center gap-4">
                           <span className={cn("text-[9px] font-bold tracking-widest px-2 py-0.5 bg-white/5 border border-white/10", getStatusColor(result?.status))}>
                              {result?.status}
                           </span>
                           <span className="text-[9px] text-white/30 uppercase tracking-[0.3em] font-mono">{result?.category}</span>
                        </div>
                     </div>

                     <div className="flex flex-col gap-8">
                        <div className="flex flex-col gap-4">
                           <span className="text-[10px] text-white/20 uppercase font-mono">KR_ORIGINAL</span>
                           <p className="text-2xl md:text-3xl font-zh-serif leading-relaxed text-white/90 italic">「{result?.kr}」</p>
                        </div>
                        <div className="flex flex-col gap-4">
                           <span className="text-[10px] text-white/20 uppercase font-mono">GLOBAL_TRANSLATION</span>
                           <div className="flex flex-col gap-6">
                              <p className="text-xl md:text-3xl font-serif leading-tight tracking-tight text-white italic">"{result?.en}"</p>
                              <div className="w-12 h-[1px] bg-synk-lavender/30" />
                              <p className="text-lg md:text-xl font-zh-serif text-white/60 tracking-wide font-light">「{result?.tc}」</p>
                           </div>
                        </div>
                     </div>
                  </div>

                  {/* Right Column: VOGUE Oracle Ending */}
                  <div className="w-full md:w-[35%] flex flex-col justify-between gap-12 pt-8 md:pt-0">
                     <div className="flex flex-col gap-8">
                        <div className="flex flex-col">
                           <span className="text-[9px] text-synk-lavender/40 uppercase tracking-[0.2em] mb-2 font-mono">IDENTIFIED_KEYWORD</span>
                           <h2 className="text-5xl md:text-6xl font-serif italic uppercase tracking-tighter text-white/90">{result?.keyword}</h2>
                        </div>
                        
                        <div className="space-y-4">
                           <span className="text-[9px] text-synk-lavender/40 uppercase tracking-[0.2em] font-mono">SYNC_ADVICE</span>
                           <p className="font-zh-serif text-[15px] md:text-[17px] leading-relaxed text-synk-lavender tracking-wide">
                              {result?.advice}
                           </p>
                        </div>
                     </div>

                     <div className="flex flex-col gap-6 items-end text-right">
                        <div className="flex flex-col">
                           <span className="text-[8px] uppercase tracking-widest text-white/20">SOURCE_DATA</span>
                           <span className="text-[11px] font-serif italic text-white/40 italic uppercase tracking-widest">{result?.track}</span>
                        </div>
                        <div className="flex items-center gap-2">
                           <span className="text-[8px] tracking-[0.8em] uppercase text-white/10">AESPA_SYNK_V4</span>
                        </div>
                     </div>
                  </div>
               </div>

               {/* Actions */}
               <div className="flex flex-wrap items-center justify-center gap-6">
                  <button 
                    onClick={handleReset}
                    className="flex items-center gap-4 px-8 py-4 bg-white/5 border border-white/10 text-white text-[10px] font-bold uppercase tracking-[0.4em] hover:bg-white hover:text-black transition-all group"
                  >
                     <RefreshCw className="w-3.5 h-3.5 group-hover:rotate-180 transition-transform duration-700" />
                     DRAW_AGAIN / 重新啟動
                  </button>
                  <button 
                    className="flex items-center gap-4 px-8 py-4 bg-synk-lavender text-black text-[10px] font-bold uppercase tracking-[0.4em] hover:brightness-125 transition-all shadow-[0_0_30px_rgba(167,139,250,0.3)]"
                  >
                     <Share2 className="w-3.5 h-3.5" />
                     SHARE_CARD / 傳輸檔案
                  </button>
                  <button 
                    className="flex items-center gap-4 px-8 py-4 bg-transparent border border-white/20 text-white/40 text-[10px] font-bold uppercase tracking-[0.4em] hover:text-white hover:border-white transition-all"
                  >
                     <Download className="w-3.5 h-3.5" />
                     ARCHIVE_META
                  </button>
               </div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}
