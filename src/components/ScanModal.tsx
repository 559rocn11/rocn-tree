import React, { useState, useRef } from 'react';
import {
  Camera,
  Upload,
  X,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  Cpu,
  Eye,
  Trees,
  Compass,
  MapPin,
} from 'lucide-react';
import { PropertyScanData } from '../types';
import { SAMPLE_PROPERTIES } from '../data/sampleProperties';

interface ScanModalProps {
  isOpen: boolean;
  onClose: () => void;
  onScanComplete: (newProperty: PropertyScanData) => void;
}

export const ScanModal: React.FC<ScanModalProps> = ({
  isOpen,
  onClose,
  onScanComplete,
}) => {
  const [activeTab, setActiveTab] = useState<'camera' | 'upload' | 'samples'>('upload');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [locationInput, setLocationInput] = useState<string>('Sacramento, CA (Zone 9b)');
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [scanStep, setScanStep] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Camera state
  const videoRef = useRef<HTMLVideoElement>(null);
  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const streamRef = useRef<MediaStream | null>(null);

  if (!isOpen) return null;

  const startCameraStream = async () => {
    try {
      setErrorMessage(null);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setCameraActive(true);
    } catch (err: any) {
      setErrorMessage('Camera access was denied or not supported in this environment. Please upload an image file instead.');
      setCameraActive(false);
    }
  };

  const stopCameraStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  const handleCapturePhoto = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth || 1280;
    canvas.height = videoRef.current.videoHeight || 720;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
      setPreviewUrl(dataUrl);
      stopCameraStream();
      setActiveTab('upload');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onload = () => {
        setPreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onload = () => {
        setPreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleExecuteScan = async () => {
    if (!previewUrl) return;
    setIsScanning(true);
    setErrorMessage(null);

    // Frontend safety net: the worker fails fast at 20s, but if the request itself
    // hangs, abort at 30s so the user always lands on the labeled demo fallback.
    const scanController = new AbortController();
    const scanTimer = setTimeout(() => scanController.abort(), 30000);

    try {
      setScanStep('Calibrating Computer Vision & Ground Mesh...');
      await new Promise((r) => setTimeout(r, 600));

      setScanStep('Identifying Existing Tree Species & Condition...');
      await new Promise((r) => setTimeout(r, 700));

      setScanStep('Calculating Solar Path, Thermal Mass & Shading Gaps...');

      // Call Express server endpoint with base64 image
      const base64Data = previewUrl.includes('base64,')
        ? previewUrl.split('base64,')[1]
        : previewUrl;

      const response = await fetch('/api/analyze-property', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: scanController.signal,
        body: JSON.stringify({
          imageBase64: base64Data,
          location: locationInput,
          goals: ['MAX_SHADE', 'MIN_WATER', 'NATIVE_ECO', 'HEAT_REDUCTION'],
        }),
      });

      if (response.ok) {
        const data = await response.json();
        if ((data as any).success === false) {
          throw new Error((data as any).error || 'Analysis failed');
        }
        setScanStep('Rendering 20-Year Canopy Projections...');
        await new Promise((r) => setTimeout(r, 500));

        const newProperty: PropertyScanData = {
          ...data,
          id: `scan-${Date.now()}`,
          imageUrl: previewUrl,
          title: `Custom Scan — ${locationInput.split(',')[0]} Yard`,
          location: locationInput,
        };
        onScanComplete(newProperty);
        onClose();
      } else {
        console.warn('API returned error status, showing labeled demo scan.');
        const fallbackProperty: PropertyScanData = {
          ...SAMPLE_PROPERTIES[0],
          id: `scan-${Date.now()}`,
          title: `Demo Scan (live analysis unavailable): ${locationInput.split(',')[0]} Estate`,
          location: locationInput,
          imageUrl: previewUrl,
        };
        onScanComplete(fallbackProperty);
        onClose();
      }
    } catch (err: any) {
      console.warn('Network or server error, falling back gracefully:', err);
      const fallbackProperty: PropertyScanData = {
        ...SAMPLE_PROPERTIES[0],
        id: `scan-${Date.now()}`,
        title: `Demo Scan (live analysis unavailable): ${locationInput.split(',')[0]} Property`,
        location: locationInput,
        imageUrl: previewUrl,
      };
      onScanComplete(fallbackProperty);
      onClose();
    } finally {
      clearTimeout(scanTimer);
      setIsScanning(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-[#0a0a0a] border border-[#222] rounded-sm p-6 shadow-2xl space-y-6 text-[#e0e0e0] my-8">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#222] pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-sm bg-[#111] border border-[#222] text-[#00FF88]">
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-black font-mono text-white tracking-tight uppercase">
                AI PROPERTY & ARBORIST SCANNER
              </h2>
              <p className="text-xs text-gray-400 font-mono">
                Capture or upload landscape imagery to initialize arborist optimization.
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              stopCameraStream();
              onClose();
            }}
            className="p-2 text-gray-400 hover:text-white hover:bg-[#111] rounded-sm transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scanning Telemetry Screen */}
        {isScanning ? (
          <div className="py-12 px-4 text-center space-y-6 bg-[#050505] rounded-sm border border-[#222]">
            <div className="relative w-20 h-20 mx-auto flex items-center justify-center">
              <div className="absolute inset-0 rounded-full border-2 border-[#222] border-t-[#00FF88] animate-spin" />
              <Trees className="w-8 h-8 text-[#00FF88] animate-pulse" />
            </div>

            <div className="space-y-2">
              <h3 className="text-base font-bold font-mono text-white uppercase tracking-wider">ANALYZING PROPERTY LANDSCAPE</h3>
              <p className="text-xs font-mono text-[#00FF88] uppercase tracking-wider animate-pulse">{scanStep}</p>
            </div>

            <div className="max-w-md mx-auto grid grid-cols-4 gap-2 pt-4 text-[10px] font-mono text-gray-400 text-left uppercase">
              <div className="p-2 bg-[#0a0a0a] rounded-sm border border-[#222]">
                <span className="text-[#00FF88] font-bold">01</span> DETECTION
              </div>
              <div className="p-2 bg-[#0a0a0a] rounded-sm border border-[#222]">
                <span className="text-[#00FF88] font-bold">02</span> SPECIES ID
              </div>
              <div className="p-2 bg-[#0a0a0a] rounded-sm border border-[#222]">
                <span className="text-[#00FF88] font-bold">03</span> SOLAR GAPS
              </div>
              <div className="p-2 bg-[#0a0a0a] rounded-sm border border-[#222]">
                <span className="text-[#00FF88] font-bold">04</span> OPTIMIZE
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Input Mode Selector */}
            <div className="flex items-center gap-2 bg-[#050505] p-1 rounded-sm border border-[#222] font-mono text-xs">
              <button
                onClick={() => {
                  stopCameraStream();
                  setActiveTab('upload');
                }}
                className={`flex-1 py-2 rounded-sm font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all ${
                  activeTab === 'upload' ? 'bg-[#111] text-[#00FF88] border border-[#00FF88]' : 'text-gray-400 hover:text-white border border-transparent'
                }`}
              >
                <Upload className="w-3.5 h-3.5" />
                <span>UPLOAD IMAGE</span>
              </button>

              <button
                onClick={() => {
                  setActiveTab('camera');
                  startCameraStream();
                }}
                className={`flex-1 py-2 rounded-sm font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all ${
                  activeTab === 'camera' ? 'bg-[#111] text-[#00FF88] border border-[#00FF88]' : 'text-gray-400 hover:text-white border border-transparent'
                }`}
              >
                <Camera className="w-3.5 h-3.5" />
                <span>LIVE CAMERA</span>
              </button>

              <button
                onClick={() => {
                  stopCameraStream();
                  setActiveTab('samples');
                }}
                className={`flex-1 py-2 rounded-sm font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all ${
                  activeTab === 'samples' ? 'bg-[#111] text-[#00FF88] border border-[#00FF88]' : 'text-gray-400 hover:text-white border border-transparent'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>SAMPLE PRESETS</span>
              </button>
            </div>

            {errorMessage && (
              <div className="p-3 bg-[#050505] border border-yellow-500/40 rounded-sm text-xs font-mono text-yellow-300 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-yellow-400 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Live Camera View */}
            {activeTab === 'camera' && (
              <div className="relative aspect-[16/10] bg-[#050505] rounded-sm overflow-hidden border border-[#222] flex items-center justify-center">
                <video ref={videoRef} playsInline autoPlay muted className="w-full h-full object-cover" />
                {cameraActive && (
                  <button
                    onClick={handleCapturePhoto}
                    className="absolute bottom-4 left-1/2 -translate-x-1/2 px-6 py-2.5 bg-[#00FF88] hover:bg-[#00e67a] text-black font-mono font-black text-xs uppercase tracking-wider rounded-sm shadow-2xl flex items-center gap-2 transition-transform active:scale-95"
                  >
                    <Camera className="w-4 h-4" />
                    <span>CAPTURE FRAME</span>
                  </button>
                )}
              </div>
            )}

            {/* Upload View */}
            {activeTab === 'upload' && (
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
                className="relative aspect-[16/9] bg-[#050505] hover:bg-[#0c0c0c] border border-dashed border-[#333] hover:border-[#00FF88] rounded-sm flex flex-col items-center justify-center p-6 text-center transition-colors cursor-pointer overflow-hidden"
              >
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="absolute inset-0 opacity-0 cursor-pointer z-10"
                />

                {previewUrl ? (
                  <div className="relative w-full h-full">
                    <img src={previewUrl} alt="Preview" className="w-full h-full object-cover rounded-sm" />
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                      <span className="bg-black/90 text-[#00FF88] text-xs font-mono font-bold uppercase tracking-wider px-3 py-1.5 rounded-sm border border-[#00FF88]/60">
                        CLICK OR DRAG TO REPLACE PHOTO
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2 pointer-events-none font-mono">
                    <div className="w-12 h-12 rounded-sm bg-[#111] border border-[#222] flex items-center justify-center mx-auto text-[#00FF88]">
                      <Upload className="w-6 h-6" />
                    </div>
                    <div className="text-sm font-bold text-white uppercase">
                      CLICK TO UPLOAD OR DRAG & DROP YARD PHOTO
                    </div>
                    <p className="text-xs text-gray-500 font-mono">
                      Accepts JPEG, PNG, WebP (Front yard, backyard, patio, aerial)
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Sample Scans View */}
            {activeTab === 'samples' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {SAMPLE_PROPERTIES.map((prop) => (
                  <button
                    key={prop.id}
                    onClick={() => {
                      setPreviewUrl(prop.imageUrl);
                      setLocationInput(prop.location);
                      setActiveTab('upload');
                    }}
                    className="p-3 bg-[#050505] hover:bg-[#111] border border-[#222] hover:border-[#00FF88] rounded-sm text-left transition-all flex items-start gap-3 group"
                  >
                    <img
                      src={prop.imageUrl}
                      alt={prop.title}
                      className="w-16 h-16 rounded-sm object-cover border border-[#222] shrink-0"
                    />
                    <div className="min-w-0 space-y-1 font-mono">
                      <div className="font-bold text-xs text-white uppercase truncate group-hover:text-[#00FF88]">{prop.title}</div>
                      <div className="text-[11px] text-gray-400 truncate">{prop.location}</div>
                      <span className="text-[10px] text-[#00FF88] font-bold block uppercase">
                        SELECT THIS PRESET →
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* Location / Climate Input */}
            <div className="space-y-1.5 font-mono text-xs">
              <label className="text-gray-400 flex items-center gap-1.5 uppercase font-bold text-[11px]">
                <MapPin className="w-3.5 h-3.5 text-[#00FF88]" />
                <span>PROPERTY LOCATION & CLIMATE ZONE</span>
              </label>
              <input
                type="text"
                value={locationInput}
                onChange={(e) => setLocationInput(e.target.value)}
                placeholder="e.g. Austin, TX (Zone 8b) or Denver, CO (Zone 6a)"
                className="w-full bg-[#050505] border border-[#222] focus:border-[#00FF88] rounded-sm px-3.5 py-2.5 text-white text-xs font-mono outline-none transition-colors"
              />
            </div>

            {/* Modal Footer Actions */}
            <div className="flex items-center justify-between pt-2 border-t border-[#222]">
              <span className="text-[11px] text-gray-500 font-mono uppercase tracking-wider">
                MULTIMODAL ARBORIST ENGINE
              </span>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    stopCameraStream();
                    onClose();
                  }}
                  className="px-4 py-2 bg-[#050505] hover:bg-[#111] text-gray-400 hover:text-white text-xs font-mono font-bold uppercase tracking-wider rounded-sm transition-colors border border-[#222]"
                >
                  CANCEL
                </button>

                <button
                  onClick={handleExecuteScan}
                  disabled={!previewUrl}
                  className="px-5 py-2 bg-[#00FF88] hover:bg-[#00e67a] text-black font-mono font-black text-xs uppercase tracking-wider rounded-sm shadow-lg flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  <Sparkles className="w-4 h-4 text-black fill-black" />
                  <span>INITIALIZE AI SCAN</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

