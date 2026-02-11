
import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, Upload, Copy, Save, Loader2, Check, Square, RectangleHorizontal, Smartphone, Image as ImageIcon, X, Sliders, Video, Film, PlayCircle, Key } from 'lucide-react';
import { enhanceProductImage, generateInstagramCopy, parseNewProductData, generateProductVideo } from '../services/geminiService';
import { Product } from '../types';

interface AIStudioProps {
  onAddProduct: (p: Product) => void;
  categories: string[];
}

type AspectRatio = "1:1" | "9:16" | "16:9";

const AIStudio: React.FC<AIStudioProps> = ({ onAddProduct, categories }) => {
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [referenceImage, setReferenceImage] = useState<string | null>(null);
  const [enhancedImage, setEnhancedImage] = useState<string | null>(null);
  const [copy, setCopy] = useState('');
  const [loading, setLoading] = useState(false);
  const [productName, setProductName] = useState('');
  const [productPrice, setProductPrice] = useState<string>('');
  const [productCategory, setProductCategory] = useState<string>(categories[1] || 'Snack');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>("1:1");
  const [similarity, setSimilarity] = useState<number>(50);
  const [isCopied, setIsCopied] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  
  const [videoPrompt, setVideoPrompt] = useState('');
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [videoLoading, setVideoLoading] = useState(false);
  const [videoStatus, setVideoStatus] = useState('');
  const [hasKey, setHasKey] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const refInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const checkKey = async () => {
      const selected = await (window as any).aistudio.hasSelectedApiKey();
      setHasKey(selected);
    };
    checkKey();
  }, []);

  const handleSelectKey = async () => {
    await (window as any).aistudio.openSelectKey();
    setHasKey(true);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'original' | 'reference') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        if (type === 'original') setOriginalImage(reader.result as string);
        else setReferenceImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const clearReference = (e: React.MouseEvent) => {
    e.stopPropagation();
    setReferenceImage(null);
    if (refInputRef.current) refInputRef.current.value = '';
  };

  const handleProcess = async () => {
    if (!originalImage || !productName) return;
    setLoading(true);
    setEnhancedImage(null);
    setCopy('');
    setVideoUrl(null);
    
    try {
      const originalBase64 = originalImage.split(',')[1];
      const referenceBase64 = referenceImage ? referenceImage.split(',')[1] : undefined;
      
      const enhanced = await enhanceProductImage(originalBase64, productCategory, aspectRatio as any, referenceBase64, similarity);
      const text = await generateInstagramCopy(productName, productCategory);
      
      setEnhancedImage(enhanced);
      setCopy(text);
    } catch (error) {
      console.error(error);
      alert("Erro ao processar imagem com a IA. Verifique sua conexão e tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateVideo = async () => {
    if (!enhancedImage || !videoPrompt) return;
    if (!hasKey) { handleSelectKey(); return; }

    setVideoLoading(true);
    setVideoUrl(null);
    try {
      const base64 = enhancedImage.split(',')[1];
      const url = await generateProductVideo(base64, videoPrompt, aspectRatio as any, setVideoStatus);
      setVideoUrl(url);
    } catch (error: any) {
      console.error(error);
      if (error.message === "KEY_NOT_FOUND") {
        setHasKey(false);
        alert("Sua chave de API expirou ou não foi encontrada.");
      } else {
        alert("Erro ao gerar vídeo. Certifique-se de que sua conta possui créditos.");
      }
    } finally {
      setVideoLoading(false);
      setVideoStatus('');
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(copy);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleQuickAdd = async () => {
    if (!enhancedImage || !productName) return;
    setLoading(true);
    try {
      let finalPrice = parseFloat(productPrice);
      if (isNaN(finalPrice)) {
        const suggestion = await parseNewProductData(productName, copy);
        finalPrice = suggestion.price;
      }

      onAddProduct({
        id: Math.random().toString(36).substr(2, 9),
        name: productName,
        description: copy.slice(0, 150) + "...",
        price: finalPrice,
        category: productCategory,
        image: enhancedImage
      });
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 3000);
    } catch (error) {
      console.error(error);
      alert("Erro ao cadastrar produto.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-10 animate-fade-in pb-20">
      <div className="flex items-center gap-4">
        <div className="bg-gray-900 dark:bg-amber-500 p-3 rounded-2xl shadow-xl shadow-gray-200 dark:shadow-amber-900/20">
          <Sparkles className="w-8 h-8 text-amber-500 dark:text-white" />
        </div>
        <div>
          <h1 className="text-4xl font-black text-gray-900 dark:text-white">Estúdio IA</h1>
          <p className="text-gray-500 dark:text-gray-400 font-medium">Crie fotos e vídeos profissionais com apenas um clique.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="space-y-8">
          <div className="bg-white dark:bg-gray-900 p-8 rounded-[32px] border dark:border-gray-800 shadow-xl shadow-gray-50 dark:shadow-black/20 space-y-8">
            <div>
              <h3 className="text-lg font-black text-gray-900 dark:text-white mb-6 flex items-center gap-3">
                <span className="bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400 w-8 h-8 rounded-full flex items-center justify-center text-xs">01</span>
                Fotos de Entrada
              </h3>
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-3">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Produto (Base)</p>
                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-gray-100 dark:border-gray-800 rounded-3xl aspect-square flex flex-col items-center justify-center cursor-pointer hover:border-amber-400 dark:hover:border-amber-500 hover:bg-amber-50 dark:hover:bg-amber-900/10 transition-all group overflow-hidden bg-gray-50/50 dark:bg-gray-800/50"
                  >
                    {originalImage ? (
                      <img src={originalImage} className="h-full w-full object-cover" alt="Original" />
                    ) : (
                      <>
                        <Upload className="w-8 h-8 text-gray-300 group-hover:text-amber-500 mb-2" />
                        <p className="text-[10px] text-gray-400 group-hover:text-amber-600 font-bold px-4 text-center">UPLOAD</p>
                      </>
                    )}
                  </div>
                  <input type="file" ref={fileInputRef} onChange={(e) => handleFileUpload(e, 'original')} className="hidden" accept="image/*" />
                </div>

                <div className="space-y-3">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Estilo (Referência)</p>
                  <div 
                    onClick={() => refInputRef.current?.click()}
                    className="border-2 border-dashed border-gray-100 dark:border-gray-800 rounded-3xl aspect-square flex flex-col items-center justify-center cursor-pointer hover:border-amber-400 dark:hover:border-amber-500 hover:bg-amber-50 dark:hover:bg-amber-900/10 transition-all group overflow-hidden relative bg-gray-50/50 dark:bg-gray-800/50"
                  >
                    {referenceImage ? (
                      <>
                        <img src={referenceImage} className="h-full w-full object-cover" alt="Referência" />
                        <button onClick={clearReference} className="absolute top-2 right-2 bg-gray-900/80 p-2 rounded-full text-white hover:bg-red-500 transition-colors">
                          <X className="w-3 h-3" />
                        </button>
                      </>
                    ) : (
                      <>
                        <ImageIcon className="w-8 h-8 text-gray-300 group-hover:text-amber-500 mb-2" />
                        <p className="text-[10px] text-gray-400 group-hover:text-amber-600 font-bold px-4 text-center uppercase tracking-tighter">Opcional</p>
                      </>
                    )}
                  </div>
                  <input type="file" ref={refInputRef} onChange={(e) => handleFileUpload(e, 'reference')} className="hidden" accept="image/*" />
                </div>
              </div>
            </div>

            <div className="border-t dark:border-gray-800 pt-8">
              <div className="flex items-center justify-between mb-4">
                <label className="text-sm font-black text-gray-900 dark:text-white flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-amber-500" />
                  Similaridade
                </label>
                <span className="text-xs font-black text-amber-600 bg-amber-50 dark:bg-amber-900/40 px-3 py-1 rounded-full">{similarity}%</span>
              </div>
              <input type="range" min="0" max="100" value={similarity} onChange={(e) => setSimilarity(parseInt(e.target.value))} className="w-full h-2 bg-gray-100 dark:bg-gray-800 rounded-lg appearance-none cursor-pointer accent-amber-500" />
            </div>
            
            <div className="border-t dark:border-gray-800 pt-8">
              <label className="block text-sm font-black text-gray-900 dark:text-white mb-4">Formato de Saída</label>
              <div className="grid grid-cols-3 gap-4">
                <button onClick={() => setAspectRatio("9:16")} className={`flex flex-col items-center gap-3 p-4 rounded-2xl border-2 transition-all ${aspectRatio === "9:16" ? 'border-amber-500 bg-amber-50 dark:bg-amber-900/20 text-amber-600' : 'bg-gray-50 dark:bg-gray-800 border-transparent text-gray-400'}`}>
                  <Smartphone className="w-5 h-5" /><span className="text-[10px] font-black uppercase">Story</span>
                </button>
                <button onClick={() => setAspectRatio("1:1")} className={`flex flex-col items-center gap-3 p-4 rounded-2xl border-2 transition-all ${aspectRatio === "1:1" ? 'border-amber-500 bg-amber-50 dark:bg-amber-900/20 text-amber-600' : 'bg-gray-50 dark:bg-gray-800 border-transparent text-gray-400'}`}>
                  <Square className="w-5 h-5" /><span className="text-[10px] font-black uppercase">Post</span>
                </button>
                <button onClick={() => setAspectRatio("16:9")} className={`flex flex-col items-center gap-3 p-4 rounded-2xl border-2 transition-all ${aspectRatio === "16:9" ? 'border-amber-500 bg-amber-50 dark:bg-amber-900/20 text-amber-600' : 'bg-gray-50 dark:bg-gray-800 border-transparent text-gray-400'}`}>
                  <RectangleHorizontal className="w-5 h-5" /><span className="text-[10px] font-black uppercase">Banner</span>
                </button>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-900 p-8 rounded-[32px] border dark:border-gray-800 shadow-xl shadow-gray-50 dark:shadow-black/20 space-y-6">
            <h3 className="text-lg font-black text-gray-900 dark:text-white mb-2 flex items-center gap-3">
              <span className="bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400 w-8 h-8 rounded-full flex items-center justify-center text-xs">02</span>
              Informações do Lanche
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-2">Nome do Produto</label>
                <input type="text" placeholder="Ex: Master Burguer 3.0" className="w-full bg-gray-50 dark:bg-gray-800 border-none p-5 rounded-[20px] focus:ring-2 focus:ring-amber-500/20 outline-none text-gray-900 dark:text-white font-bold" value={productName} onChange={e => setProductName(e.target.value)} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-2">Preço Estimado</label>
                  <input type="number" placeholder="0,00" className="w-full bg-gray-50 dark:bg-gray-800 border-none p-5 rounded-[20px] focus:ring-2 focus:ring-amber-500/20 outline-none text-gray-900 dark:text-white font-bold" value={productPrice} onChange={e => setProductPrice(e.target.value)} />
                </div>
                <div>
                  <label className="block text-xs font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-2">Categoria</label>
                  <select className="w-full bg-gray-50 dark:bg-gray-800 border-none p-5 rounded-[20px] focus:ring-2 focus:ring-amber-500/20 outline-none text-gray-900 dark:text-white font-bold appearance-none" value={productCategory} onChange={e => setProductCategory(e.target.value)}>
                    {categories.filter(c => c !== 'Todos').map(c => <option key={c} value={c} className="text-gray-900 dark:text-white font-bold">{c}</option>)}
                  </select>
                </div>
              </div>
            </div>
            <button onClick={handleProcess} disabled={loading || !originalImage || !productName} className="w-full bg-gray-900 dark:bg-amber-500 text-amber-500 dark:text-white font-black py-5 rounded-[20px] hover:bg-black dark:hover:bg-amber-600 transition-all disabled:opacity-50 flex items-center justify-center gap-3 shadow-xl active:scale-[0.98]">
              {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Sparkles className="w-6 h-6" />}
              GERAR ARTE IA
            </button>
          </div>
        </div>

        <div className="space-y-8">
          <div className="bg-white dark:bg-gray-900 p-8 rounded-[32px] border dark:border-gray-800 shadow-xl shadow-gray-50 dark:shadow-black/20 h-full flex flex-col">
            <h3 className="text-lg font-black text-gray-900 dark:text-white mb-6">Resultado Profissional</h3>
            <div className={`bg-gray-50 dark:bg-gray-800 rounded-[28px] flex items-center justify-center overflow-hidden border border-gray-100 dark:border-gray-700 relative min-h-[400px] shadow-inner ${aspectRatio === '9:16' ? 'aspect-[9/16]' : aspectRatio === '16:9' ? 'aspect-video' : 'aspect-square'}`}>
              {videoUrl ? (
                <video src={videoUrl} className="absolute inset-0 w-full h-full object-cover" controls autoPlay loop />
              ) : enhancedImage ? (
                <img src={enhancedImage} className="absolute inset-0 w-full h-full object-cover" alt="Resultado IA" />
              ) : (
                <div className="text-center p-12">
                   {loading ? (
                    <div className="flex flex-col items-center gap-6">
                      <div className="w-16 h-16 border-4 border-amber-100 border-t-amber-500 rounded-full animate-spin"></div>
                      <p className="text-gray-500 dark:text-gray-400 font-bold animate-pulse">A IA está preparando sua foto...</p>
                    </div>
                  ) : videoLoading ? (
                    <div className="flex flex-col items-center gap-6">
                      <Film className="w-16 h-16 text-amber-500 animate-bounce" />
                      <div className="text-center">
                        <p className="text-gray-900 dark:text-white font-black text-xl">Dando vida ao seu lanche...</p>
                        <p className="text-xs text-gray-400 font-bold mt-2 uppercase tracking-widest">{videoStatus}</p>
                      </div>
                    </div>
                  ) : (
                    <div className="opacity-20 flex flex-col items-center gap-4">
                      <Sparkles className="w-20 h-20 text-gray-300 dark:text-gray-600" />
                      <p className="text-gray-400 dark:text-gray-600 font-black uppercase tracking-tighter">Pré-visualização</p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {enhancedImage && !videoLoading && !videoUrl && (
              <div className="mt-8 p-6 bg-amber-50/50 dark:bg-amber-900/10 rounded-[24px] border border-amber-100 dark:border-amber-900/20 animate-slide-up space-y-4">
                <div className="flex items-center gap-3 text-amber-800 dark:text-amber-500 font-black uppercase text-xs tracking-widest">
                  <Video className="w-5 h-5" /> Marketing em Vídeo
                </div>
                <textarea placeholder="O que acontece no vídeo? (Ex: 'Lanche sendo montado com fumaça saindo')" className="w-full bg-white dark:bg-gray-800 p-4 rounded-xl border-none shadow-sm focus:ring-2 focus:ring-amber-500/20 outline-none text-gray-900 dark:text-white font-medium text-sm min-h-[100px]" value={videoPrompt} onChange={e => setVideoPrompt(e.target.value)} />
                <button onClick={hasKey ? handleGenerateVideo : handleSelectKey} disabled={!videoPrompt} className="w-full bg-amber-500 text-white font-black py-4 rounded-xl hover:bg-amber-600 transition-all flex items-center justify-center gap-2 shadow-lg shadow-amber-200">
                  {hasKey ? <><Video className="w-4 h-4" /> GERAR VÍDEO</> : <><Key className="w-4 h-4" /> CONFIGURAR CHAVE API</>}
                </button>
              </div>
            )}

            {copy && !videoLoading && (
              <div className="mt-8 flex-grow flex flex-col space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-black text-gray-900 dark:text-white flex items-center gap-2 text-sm uppercase tracking-widest">
                    <Copy className="w-4 h-4 text-amber-500" /> Legenda Sugerida
                  </h4>
                  <button onClick={copyToClipboard} className="text-xs font-black text-amber-600 hover:text-amber-700 underline uppercase">
                    {isCopied ? "Copiado!" : "Copiar Legenda"}
                  </button>
                </div>
                <div className="bg-gray-50 dark:bg-gray-800 p-6 rounded-[24px] text-sm text-gray-600 dark:text-gray-400 font-medium border border-gray-100 dark:border-gray-700 leading-relaxed italic">
                  "{copy}"
                </div>
                <div className="mt-auto pt-6 flex gap-3">
                  <button onClick={handleQuickAdd} disabled={isSaved || loading} className="flex-grow bg-green-600 text-white font-black py-5 rounded-2xl hover:bg-green-700 transition-all flex items-center justify-center gap-2 shadow-xl shadow-green-100 dark:shadow-green-900/20 active:scale-[0.98]">
                    {isSaved ? <Check className="w-5 h-5" /> : <Save className="w-5 h-5" />}
                    {isSaved ? "SALVO COM SUCESSO" : "CADASTRAR NO CARDÁPIO"}
                  </button>
                  {videoUrl && (
                    <button onClick={() => { setVideoUrl(null); setVideoPrompt(''); }} className="p-5 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded-2xl hover:bg-gray-200 dark:hover:bg-gray-700 transition-all">
                      <ImageIcon className="w-6 h-6" />
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIStudio;
