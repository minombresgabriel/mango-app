
import React, { useState, useRef } from 'react';
import { geminiService } from '../services/geminiService';
import { useLanguage } from '../contexts/LanguageContext';

const ImageEditPage: React.FC = () => {
    const { t } = useLanguage();
    const [selectedImage, setSelectedImage] = useState<string | null>(null);
    const [mimeType, setMimeType] = useState<string>('');
    const [prompt, setPrompt] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [resultImage, setResultImage] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                const base64String = (reader.result as string).split(',')[1];
                setSelectedImage(base64String);
                setMimeType(file.type);
                setResultImage(null);
                setError(null);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleProcess = async () => {
        if (!selectedImage || !prompt.trim()) return;

        setIsProcessing(true);
        setError(null);
        try {
            const editedImage = await geminiService.editImage(selectedImage, prompt, mimeType);
            setResultImage(editedImage);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Algo salió mal.");
        } finally {
            setIsProcessing(false);
        }
    };

    const downloadImage = () => {
        if (!resultImage) return;
        const link = document.createElement('a');
        link.href = resultImage;
        link.download = `mango-edit-${Date.now()}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="space-y-8 animate-fade-in pb-10">
            <div className="text-center">
                <h1 className="text-3xl font-black text-mango-dark">Mango Studio</h1>
                <p className="text-mango-slate mt-2 font-medium">Edita tus fotos con el poder de la IA.</p>
            </div>

            <div className="bg-white p-6 rounded-3xl shadow-sm border border-mango-divider">
                <div 
                    onClick={() => fileInputRef.current?.click()}
                    className={`relative w-full aspect-square bg-mango-light rounded-2xl border-4 border-dashed transition-all flex flex-col items-center justify-center cursor-pointer overflow-hidden ${
                        selectedImage ? 'border-mango-leaf/30' : 'border-mango-divider hover:border-mango-vibrant'
                    }`}
                >
                    {selectedImage ? (
                        <img 
                            src={`data:${mimeType};base64,${selectedImage}`} 
                            alt="Preview" 
                            className="w-full h-full object-cover" 
                        />
                    ) : (
                        <div className="text-center p-8">
                            <div className="text-5xl mb-4">🖼️</div>
                            <p className="text-mango-dark font-bold">Toca para subir una foto</p>
                            <p className="text-xs text-mango-slate mt-2">Recibos, compras o lo que quieras.</p>
                        </div>
                    )}
                    <input 
                        type="file" 
                        ref={fileInputRef} 
                        onChange={handleFileChange} 
                        className="hidden" 
                        accept="image/*" 
                    />
                </div>

                <div className="mt-6 space-y-4">
                    <label className="block text-xs font-black text-mango-slate uppercase tracking-widest ml-1">¿Qué quieres cambiar?</label>
                    <textarea
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder='ej. "Añade un filtro retro", "Borra el fondo", "Haz que parezca un dibujo"'
                        className="w-full px-5 py-4 text-mango-dark bg-mango-light border border-mango-divider rounded-2xl shadow-sm focus:outline-none focus:ring-2 focus:ring-mango-vibrant font-bold text-base min-h-[100px] resize-none"
                    />
                    
                    <button
                        onClick={handleProcess}
                        disabled={isProcessing || !selectedImage || !prompt.trim()}
                        className="w-full px-4 py-4 bg-mango-vibrant text-white font-black rounded-2xl hover:bg-mango-orange shadow-lg shadow-mango-vibrant/20 transition-all active:scale-95 disabled:opacity-50 disabled:grayscale disabled:shadow-none uppercase tracking-widest flex items-center justify-center space-x-2"
                    >
                        {isProcessing ? (
                            <>
                                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                <span>Procesando con Magia...</span>
                            </>
                        ) : (
                            <>
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" /></svg>
                                <span>Aplicar Cambios</span>
                            </>
                        )}
                    </button>
                    {error && <p className="text-xs text-red-500 font-bold bg-red-50 p-4 rounded-xl">{error}</p>}
                </div>
            </div>

            {resultImage && (
                <div className="bg-white p-6 rounded-3xl shadow-xl border border-mango-leaf/20 animate-fade-in">
                    <h2 className="text-xl font-bold text-mango-dark mb-4 flex items-center">
                        <span className="text-2xl mr-2">✨</span> Resultado
                    </h2>
                    <div className="rounded-2xl overflow-hidden shadow-lg border border-mango-divider">
                        <img src={resultImage} alt="Edited Result" className="w-full h-auto" />
                    </div>
                    <button
                        onClick={downloadImage}
                        className="mt-6 w-full px-4 py-4 bg-mango-leaf text-white font-black rounded-2xl hover:bg-mango-leaf/90 transition-all shadow-lg shadow-mango-leaf/20 uppercase tracking-widest flex items-center justify-center space-x-2"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                        <span>Descargar Imagen</span>
                    </button>
                </div>
            )}
        </div>
    );
};

export default ImageEditPage;
