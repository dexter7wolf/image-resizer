'use client';

import { useState } from 'react';
import { trpc } from '@/lib/trpc';

export default function Home() {
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [format, setFormat] = useState<'jpeg' | 'png' | 'webp'>('webp');
  const [quality, setQuality] = useState(85);
  const [width, setWidth] = useState(1920);
  const [height, setHeight] = useState(1080);
  const [maxWeight, setMaxWeight] = useState(500);
  const [results, setResults] = useState<string[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);

  const processMutation = trpc.image.processBatch.useMutation();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const selectedFiles = Array.from(e.target.files);
      setFiles(selectedFiles);

      const newPreviews = await Promise.all(
        selectedFiles.map((file) => {
          return new Promise<string>((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result as string);
            reader.readAsDataURL(file);
          });
        })
      );
      setPreviews(newPreviews);
    }
  };

  const startBatch = async () => {
    if (files.length === 0) return;
    setIsProcessing(true);
    setProgress(0);
    setResults([]);

    try {
      // Process in small chunks to avoid payload limits if base64 is large
      const batchSize = 2;
      const allResults: string[] = [];

      for (let i = 0; i < previews.length; i += batchSize) {
        const chunk = previews.slice(i, i + batchSize);
        const response = await processMutation.mutateAsync({
          images: chunk,
          options: {
            format,
            quality,
            width,
            height,
            maxWeight,
          },
        });

        if (response.success && response.results) {
          allResults.push(...response.results);
        }

        setProgress(Math.round(((i + chunk.length) / previews.length) * 100));
      }

      setResults(allResults);
    } catch (error) {
      console.error('Processing failed:', error);
      alert('Error processing images. Check console.');
    } finally {
      setIsProcessing(false);
    }
  };

  const downloadAll = () => {
    results.forEach((dataUrl, index) => {
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = `processed-image-${index + 1}.${format}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    });
  };

  return (
    <main className="container">
      <div className="title-section">
        <h1>Batch Image Resizer</h1>
        <p>Premium AI-Guided Smart Cropping & Quality Optimization</p>
      </div>

      <div className="glass-card">
        <div className="form-grid">
          <div className="input-group">
            <label>Output Format</label>
            <select value={format} onChange={(e) => setFormat(e.target.value as any)}>
              <option value="jpeg">JPEG</option>
              <option value="png">PNG</option>
              <option value="webp">WebP</option>
            </select>
          </div>

          <div className="input-group">
            <label>Quality (1-100)</label>
            <input
              type="number"
              value={quality}
              onChange={(e) => setQuality(Number(e.target.value))}
              min="1" max="100"
            />
          </div>

          <div className="input-group">
            <label>Target Resolution</label>
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <input
                type="number"
                value={width}
                onChange={(e) => setWidth(Number(e.target.value))}
                placeholder="W"
              />
              <span>×</span>
              <input
                type="number"
                value={height}
                onChange={(e) => setHeight(Number(e.target.value))}
                placeholder="H"
              />
            </div>
          </div>

          <div className="input-group">
            <label>Max Weight (KB)</label>
            <input
              type="number"
              value={maxWeight}
              onChange={(e) => setMaxWeight(Number(e.target.value))}
            />
          </div>
        </div>

        <div className="upload-zone" onClick={() => document.getElementById('file-input')?.click()}>
          <input
            type="file"
            id="file-input"
            hidden
            multiple
            accept="image/*"
            onChange={handleFileChange}
          />
          <span className="upload-icon">📸</span>
          <h2>{files.length > 0 ? `${files.length} images selected` : 'Drop images or click to upload'}</h2>
          <p>Instant batch processing with smart cropping</p>
        </div>

        {isProcessing && (
          <div className="progress-container">
            <label>Processing {progress}%</label>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${progress}%` }}></div>
            </div>
          </div>
        )}

        {!isProcessing && files.length > 0 && results.length === 0 && (
          <button className="btn" onClick={startBatch}>
            Start Batch Processing
          </button>
        )}

        {results.length > 0 && (
          <div style={{ marginTop: '2rem' }}>
            <button className="btn" onClick={downloadAll} style={{ background: 'var(--accent)' }}>
              Download All Processed Images
            </button>
            <div className="results-grid">
              {results.map((img, i) => (
                <div key={i} className="result-item">
                  <img src={img} alt={`Result ${i}`} />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
