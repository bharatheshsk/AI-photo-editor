import React, { useState, useCallback, useMemo } from 'react';
import { editImageWithNanoBanana } from './services/geminiService';
import type { ImageFile, EditedImageResult } from './types';

// SVG Icons
const UploadIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5" />
  </svg>
);

const MagicWandIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.53 16.122a3 3 0 0 0-5.78 1.128 2.25 2.25 0 0 1-2.47 2.118L2.25 12l2.22-4.502a2.25 2.25 0 0 1 2.47-2.118 3 3 0 0 0 5.78-1.128c.153-.44.54-.832 1.012-1.012A3 3 0 0 1 12 2.25a3 3 0 0 1 2.25.937 3 3 0 0 0 5.78 1.128 2.25 2.25 0 0 1 2.47 2.118L21.75 12l-2.22 4.502a2.25 2.25 0 0 1-2.47 2.118 3 3 0 0 0-5.78-1.128 3 3 0 0 1-2.25-.937z" />
    </svg>
);

// Helper Components defined outside the main App component
const Header: React.FC = () => (
  <header className="w-full text-center py-6">
    <h1 className="text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-brand-primary to-brand-secondary">
      AI Photo Studio
    </h1>
    <p className="text-dark-text-secondary mt-2">Edit your photos with the power of Nano Banana AI</p>
  </header>
);

interface ImageDisplayProps {
  title: string;
  imageUrl?: string;
  isLoading?: boolean;
  responseText?: string;
}

const ImageDisplay: React.FC<ImageDisplayProps> = ({ title, imageUrl, isLoading = false, responseText }) => (
  <div className="bg-dark-card rounded-lg p-4 flex flex-col items-center justify-center border border-dark-border w-full aspect-square">
    <h2 className="text-lg font-semibold text-dark-text-secondary mb-3">{title}</h2>
    <div className="w-full h-full bg-dark-bg rounded-md flex items-center justify-center relative overflow-hidden">
      {isLoading && (
        <div className="absolute inset-0 bg-black bg-opacity-50 flex flex-col items-center justify-center z-10">
          <div className="w-16 h-16 border-4 border-dark-border border-t-brand-primary rounded-full animate-spin"></div>
          <p className="mt-4 text-center">AI is thinking...</p>
        </div>
      )}
      {imageUrl ? (
        <img src={imageUrl} alt={title} className="max-w-full max-h-full object-contain" />
      ) : (
        <div className="text-dark-text-secondary text-center p-4">
            <p>{isLoading ? 'Generating your masterpiece...' : 'Your image will appear here.'}</p>
        </div>
      )}
    </div>
    {responseText && !isLoading && (
      <p className="text-sm text-dark-text-secondary mt-3 p-2 bg-dark-bg rounded-md text-center">{responseText}</p>
    )}
  </div>
);

interface ImageUploadProps {
  onImageSelect: (image: ImageFile) => void;
  disabled: boolean;
}

const ImageUpload: React.FC<ImageUploadProps> = ({ onImageSelect, disabled }) => {
    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const dataUrl = e.target?.result as string;
                const base64 = dataUrl.split(',')[1];
                onImageSelect({
                    name: file.name,
                    dataUrl,
                    base64,
                    mimeType: file.type
                });
            };
            reader.readAsDataURL(file);
        }
    };
    
    return (
        <div className="w-full">
            <label htmlFor="file-upload" className={`cursor-pointer w-full flex flex-col items-center justify-center p-6 border-2 border-dashed rounded-lg transition-colors ${disabled ? 'border-gray-600 bg-gray-800 text-gray-500 cursor-not-allowed' : 'border-dark-border hover:border-brand-primary hover:bg-dark-card'}`}>
                <UploadIcon className="w-10 h-10 mb-3" />
                <span className="font-semibold">{disabled ? 'Processing...' : 'Click to upload or drag & drop'}</span>
                <span className="text-sm text-dark-text-secondary">PNG, JPG, GIF up to 10MB</span>
            </label>
            <input id="file-upload" type="file" className="hidden" onChange={handleFileChange} accept="image/*" disabled={disabled} />
        </div>
    );
};


// Main Application Component
function App() {
  const [originalImage, setOriginalImage] = useState<ImageFile | null>(null);
  const [editedResult, setEditedResult] = useState<EditedImageResult | null>(null);
  const [prompt, setPrompt] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleImageSelect = useCallback((image: ImageFile) => {
    setOriginalImage(image);
    setEditedResult(null); // Clear previous edit
    setError(null);
  }, []);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!originalImage || !prompt || isLoading) return;

    setIsLoading(true);
    setError(null);
    setEditedResult(null);

    try {
      const result = await editImageWithNanoBanana(originalImage.base64, originalImage.mimeType, prompt);
      setEditedResult(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred.');
    } finally {
      setIsLoading(false);
    }
  };
  
  const isSubmitDisabled = useMemo(() => !originalImage || !prompt.trim() || isLoading, [originalImage, prompt, isLoading]);

  return (
    <div className="min-h-screen bg-dark-bg font-sans flex flex-col items-center p-4">
      <main className="container mx-auto flex flex-col items-center gap-8 w-full max-w-5xl">
        <Header />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
          <ImageDisplay title="Original" imageUrl={originalImage?.dataUrl} />
          <ImageDisplay title="Edited by AI" imageUrl={editedResult?.imageUrl} isLoading={isLoading} responseText={editedResult?.text} />
        </div>

        {error && (
            <div className="bg-red-900 border border-red-700 text-red-100 px-4 py-3 rounded-lg relative w-full text-center" role="alert">
                <strong className="font-bold">Error: </strong>
                <span className="block sm:inline">{error}</span>
            </div>
        )}
        
        <div className="w-full bg-dark-card border border-dark-border rounded-lg p-6">
          {!originalImage ? (
             <ImageUpload onImageSelect={handleImageSelect} disabled={isLoading} />
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div className='flex items-center justify-between'>
                    <p className="font-medium text-dark-text-secondary">Selected: <span className="text-dark-text">{originalImage.name}</span></p>
                    <button type="button" onClick={() => setOriginalImage(null)} className="text-sm text-brand-primary hover:text-brand-secondary disabled:opacity-50" disabled={isLoading}>Change Image</button>
                </div>

                <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Describe the edit you want to make... e.g., 'add a birthday hat on the cat' or 'make this a watercolor painting'"
                    className="w-full p-3 bg-dark-bg border border-dark-border rounded-md focus:ring-2 focus:ring-brand-primary focus:outline-none transition-all resize-none"
                    rows={3}
                    disabled={isLoading}
                />
                
                <button 
                    type="submit" 
                    disabled={isSubmitDisabled}
                    className="w-full flex items-center justify-center gap-2 bg-brand-primary text-dark-bg font-bold py-3 px-4 rounded-lg transition-all duration-300 hover:bg-brand-secondary disabled:bg-gray-600 disabled:cursor-not-allowed disabled:text-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-dark-card focus:ring-brand-secondary"
                >
                    {isLoading ? (
                        <>
                         <div className="w-5 h-5 border-2 border-dark-bg border-t-transparent rounded-full animate-spin"></div>
                         <span>Editing...</span>
                        </>
                    ) : (
                        <>
                         <MagicWandIcon className="w-5 h-5" />
                         <span>Apply AI Edit</span>
                        </>
                    )}
                </button>
            </form>
          )}
        </div>
      </main>
      <footer className="text-center py-4 mt-8">
        <p className="text-dark-text-secondary text-sm">Powered by Google Gemini</p>
      </footer>
    </div>
  );
}

export default App;
