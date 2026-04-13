import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Shirt, 
  User, 
  Sparkles, 
  Download, 
  RefreshCcw, 
  Info, 
  CheckCircle2, 
  AlertCircle,
  Footprints,
  Layers
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { ImageUploader } from '@/components/ImageUploader';
import { performVirtualTryOn, TryOnParams } from '@/services/gemini';
import { cn } from '@/lib/utils';

export default function App() {
  const [personImage, setPersonImage] = useState<string | null>(null);
  const [clothingImage, setClothingImage] = useState<string | null>(null);
  const [accessoryImage, setAccessoryImage] = useState<string | null>(null);
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState<string | null>(null);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const resultRef = useRef<HTMLDivElement>(null);

  const handleTryOn = async () => {
    if (!personImage) {
      setError("請先上傳人物照片");
      return;
    }
    if (!clothingImage && !accessoryImage) {
      setError("請至少上傳一件衣服或配件");
      return;
    }

    setIsProcessing(true);
    setError(null);
    setResultImage(null);
    setAnalysis(null);

    try {
      let currentBaseImage = personImage;
      let finalAnalysis = "";

      // Step 1: Clothing
      if (clothingImage) {
        setProcessingStep("正在合成服飾...");
        const clothingResult = await performVirtualTryOn({
          baseImage: currentBaseImage,
          itemImage: clothingImage,
          itemType: "clothing"
        });
        currentBaseImage = clothingResult.imageUrl;
        finalAnalysis += clothingResult.analysis + "\n\n";
      }

      // Step 2: Accessory
      if (accessoryImage) {
        setProcessingStep("正在添加配件...");
        const accessoryResult = await performVirtualTryOn({
          baseImage: currentBaseImage,
          itemImage: accessoryImage,
          itemType: "accessory"
        });
        currentBaseImage = accessoryResult.imageUrl;
        finalAnalysis += accessoryResult.analysis;
      }

      setResultImage(currentBaseImage);
      setAnalysis(finalAnalysis);
      
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#F27D26', '#141414', '#FFFFFF']
      });

      // Scroll to result
      setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } catch (err: any) {
      setError(err.message || "試穿過程中發生錯誤，請重試。");
    } finally {
      setIsProcessing(false);
      setProcessingStep(null);
    }
  };

  const handleDownload = () => {
    if (!resultImage) return;
    const link = document.createElement('a');
    link.href = resultImage;
    link.download = `virtual-try-on-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const resetAll = () => {
    setPersonImage(null);
    setClothingImage(null);
    setAccessoryImage(null);
    setResultImage(null);
    setAnalysis(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-[#141414] font-sans selection:bg-[#F27D26] selection:text-white">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-[#F8F7F4]/80 backdrop-blur-md border-b border-[#141414]/10">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#141414] rounded-full flex items-center justify-center">
              <Sparkles className="text-white w-6 h-6" />
            </div>
            <h1 className="text-2xl font-bold tracking-tighter uppercase italic font-serif">
              Gemini <span className="text-[#F27D26]">Nano</span> Banana
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={resetAll} className="hidden sm:flex">
              <RefreshCcw className="w-4 h-4 mr-2" />
              重置
            </Button>
            <Badge variant="outline" className="bg-white border-[#141414]/20 px-3 py-1">
              Professional Edition
            </Badge>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          
          {/* Left Column: Uploaders */}
          <div className="lg:col-span-7 space-y-12">
            <section>
              <div className="flex items-center gap-2 mb-6">
                <div className="w-8 h-8 rounded-full bg-[#F27D26]/10 flex items-center justify-center">
                  <User className="w-4 h-4 text-[#F27D26]" />
                </div>
                <h2 className="text-xl font-bold uppercase tracking-tight">1. 上傳人物照片</h2>
              </div>
              <div className="mb-4 p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-3 text-amber-800">
                <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
                <p className="text-sm font-medium">提示：上傳的照片建議不要包含頭部，這將有助於 AI 更精準地辨識身體曲線並提升試穿效果。</p>
              </div>
              <ImageUploader 
                label="人物全身或半身照 (建議無頭部)" 
                description="請確保光線充足且背景簡潔，以便 AI 辨識身體曲線"
                onImageUpload={setPersonImage}
                aspectRatio="portrait"
              />
            </section>

            <section>
              <div className="flex items-center gap-2 mb-6">
                <div className="w-8 h-8 rounded-full bg-[#F27D26]/10 flex items-center justify-center">
                  <Shirt className="w-4 h-4 text-[#F27D26]" />
                </div>
                <h2 className="text-xl font-bold uppercase tracking-tight">2. 選擇試穿服飾</h2>
              </div>
              
              <ImageUploader 
                label="服飾照片" 
                description="AI 將自動辨識服飾種類 (上衣、褲子或套裝)"
                onImageUpload={setClothingImage}
                aspectRatio="square"
              />
            </section>

            <section>
              <div className="flex items-center gap-2 mb-6">
                <div className="w-8 h-8 rounded-full bg-[#F27D26]/10 flex items-center justify-center">
                  <Footprints className="w-4 h-4 text-[#F27D26]" />
                </div>
                <h2 className="text-xl font-bold uppercase tracking-tight">3. 配件 (選填)</h2>
              </div>
              <ImageUploader 
                label="鞋子或配飾" 
                description="將在衣服試穿完成後進行合成"
                onImageUpload={setAccessoryImage}
                aspectRatio="square"
              />
            </section>

            <div className="pt-6">
              <Button 
                size="lg" 
                className="w-full h-16 text-lg font-bold uppercase tracking-widest bg-[#141414] hover:bg-[#F27D26] transition-all duration-300 rounded-xl shadow-xl shadow-[#141414]/10 group"
                onClick={handleTryOn}
                disabled={isProcessing}
              >
                {isProcessing ? (
                  <>
                    <RefreshCcw className="w-6 h-6 mr-3 animate-spin" />
                    {processingStep || "AI 合成中..."}
                  </>
                ) : (
                  <>
                    <Sparkles className="w-6 h-6 mr-3 group-hover:animate-pulse" />
                    立即試穿
                  </>
                )}
              </Button>
              
              {error && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-4 p-4 bg-destructive/10 border border-destructive/20 rounded-xl flex items-start gap-3 text-destructive"
                >
                  <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
                  <p className="text-sm font-medium">{error}</p>
                </motion.div>
              )}
            </div>
          </div>

          {/* Right Column: Results & Info */}
          <div className="lg:col-span-5 space-y-8">
            <div className="sticky top-32">
              <div ref={resultRef}>
                <AnimatePresence mode="wait">
                  {resultImage ? (
                    <motion.div
                      key="result"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="space-y-6"
                    >
                      <Card className="overflow-hidden border-none shadow-2xl rounded-2xl bg-white">
                        <div className="aspect-[3/4] relative">
                          <img 
                            src={resultImage} 
                            alt="Try-on Result" 
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute top-4 right-4">
                            <Badge className="bg-[#141414]/80 backdrop-blur-md text-white border-none px-3 py-1">
                              AI Generated
                            </Badge>
                          </div>
                        </div>
                        <CardContent className="p-6 space-y-4">
                          <div className="flex items-center justify-between">
                            <h3 className="text-xl font-bold uppercase font-serif italic">試穿結果</h3>
                            <Button onClick={handleDownload} className="bg-[#F27D26] hover:bg-[#D96A1B] text-white rounded-full px-6">
                              <Download className="w-4 h-4 mr-2" />
                              儲存照片
                            </Button>
                          </div>
                          <Separator className="bg-[#141414]/5" />
                          <div className="space-y-3">
                            <div className="flex items-center gap-2 text-[#F27D26]">
                              <Info className="w-4 h-4" />
                              <span className="text-xs font-bold uppercase tracking-wider">AI 時尚分析</span>
                            </div>
                            <ScrollArea className="h-32 pr-4">
                              <p className="text-sm text-muted-foreground leading-relaxed italic whitespace-pre-wrap">
                                {analysis || "AI 正在分析您的穿搭風格..."}
                              </p>
                            </ScrollArea>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ) : isProcessing ? (
                    <motion.div
                      key="loading"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="space-y-6"
                    >
                      <Card className="overflow-hidden border-none shadow-xl rounded-2xl bg-white p-12 flex flex-col items-center justify-center text-center space-y-6">
                        <div className="relative">
                          <div className="w-24 h-24 border-4 border-[#F27D26]/20 border-t-[#F27D26] rounded-full animate-spin" />
                          <Sparkles className="absolute inset-0 m-auto w-8 h-8 text-[#F27D26] animate-pulse" />
                        </div>
                        <div className="space-y-2">
                          <h3 className="text-xl font-bold uppercase tracking-tight">{processingStep || "正在合成"}</h3>
                          <p className="text-sm text-muted-foreground max-w-[250px]">
                            Gemini Nano Banana Pro 正在精準合成，請稍候片刻...
                          </p>
                        </div>
                        <div className="w-full max-w-[200px] h-1.5 bg-[#141414]/5 rounded-full overflow-hidden">
                          <motion.div 
                            className="h-full bg-[#F27D26]"
                            animate={{ x: ["-100%", "100%"] }}
                            transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
                          />
                        </div>
                      </Card>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="empty"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="space-y-6"
                    >
                      <Card className="border-2 border-dashed border-[#141414]/10 rounded-2xl bg-white/50 p-12 flex flex-col items-center justify-center text-center space-y-4">
                        <div className="w-16 h-16 rounded-full bg-[#141414]/5 flex items-center justify-center">
                          <Layers className="w-8 h-8 text-muted-foreground/40" />
                        </div>
                        <div className="space-y-1">
                          <h3 className="text-lg font-bold text-muted-foreground/60 uppercase tracking-tight">等待試穿</h3>
                          <p className="text-xs text-muted-foreground/40 max-w-[200px]">
                            上傳照片並點擊試穿按鈕，即可看到 AI 合成效果
                          </p>
                        </div>
                      </Card>

                      <div className="bg-white rounded-2xl p-6 border border-[#141414]/5 space-y-4">
                        <h4 className="text-sm font-bold uppercase tracking-widest flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-green-500" />
                          技術亮點
                        </h4>
                        <ul className="space-y-3">
                          {[
                            "分階段精準合成 (先衣服後配件)",
                            "自動辨識服飾種類與穿搭位置",
                            "Gemini Nano Banana Pro 深度合成技術",
                            "高精度服飾紋理與光影處理"
                          ].map((item, i) => (
                            <li key={i} className="flex items-start gap-3 text-xs text-muted-foreground">
                              <div className="w-1 h-1 rounded-full bg-[#F27D26] mt-1.5" />
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-24 border-t border-[#141414]/10 py-12 bg-white">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-[#141414] rounded-full flex items-center justify-center">
              <Sparkles className="text-white w-4 h-4" />
            </div>
            <span className="text-sm font-bold uppercase tracking-widest">AI Virtual Try-On</span>
          </div>
          <p className="text-xs text-muted-foreground uppercase tracking-widest">
            Powered by Google Gemini & Nano Banana Pro Technology
          </p>
          <div className="flex gap-6">
            <a href="#" className="text-xs font-bold uppercase tracking-widest hover:text-[#F27D26] transition-colors">Privacy</a>
            <a href="#" className="text-xs font-bold uppercase tracking-widest hover:text-[#F27D26] transition-colors">Terms</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
