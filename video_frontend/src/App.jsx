import React, { useState, useEffect } from 'react';
import { Video, Sparkles, Play, Download, Loader2, CheckCircle2, Clock, Cpu, Film, Layers, ShieldCheck } from 'lucide-react';

const API_BASE = 'http://localhost:8090';

const DEFAULT_PROMPT = `Photorealistic 4K cinematic footage of real agricultural wheat farming: The camera begins nestled deeply at soil level, revealing moist furrowed earth and textured wheat stalks with distinct node joints and ribbed ligules. Extreme macro close-ups of immature green wheat spikelets showing intricate awns, bristled palea, and tightly packed glumes catching direct morning sunlight with subtle subsurface scattering. The camera performs a smooth, steady, vertical crane ascent straight through the canopy, brushing past trembling wheat ears swayed by a light breeze. Clearing the field level, it smoothly angles downward into an expansive high-altitude drone top-down view of sprawling geometric farmland, displaying tractor tramlines, soil-moisture gradients, boundary irrigation ditches, and patchwork crop segments. Cinematic lighting, neutral color grade, photorealistic physics, zero motion blur, zero digital warping.`;

export default function App() {
  const [prompt, setPrompt] = useState(DEFAULT_PROMPT);
  const [modelGateway, setModelGateway] = useState('fal-ai/kling');
  const [activeJobId, setActiveJobId] = useState(null);
  const [jobStatus, setJobStatus] = useState(null); // { status, progress, video_url, error }
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Poll active job status
  useEffect(() => {
    if (!activeJobId) return;

    const pollInterval = setInterval(async () => {
      try {
        const res = await fetch(`${API_BASE}/api/jobs/${activeJobId}`);
        if (res.ok) {
          const data = await res.json();
          setJobStatus(data);
          if (data.status === 'Completed' || data.status === 'Failed') {
            clearInterval(pollInterval);
            setIsSubmitting(false);
          }
        }
      } catch (err) {
        console.error('Job polling error:', err);
      }
    }, 1000);

    return () => clearInterval(pollInterval);
  }, [activeJobId]);

  const handleGenerateClick = async () => {
    if (!prompt.trim() || isSubmitting) return;

    setIsSubmitting(true);
    setJobStatus({ status: 'Queued', progress: 5 });

    try {
      const res = await fetch(`${API_BASE}/api/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, model_gateway: modelGateway }),
      });

      if (!res.ok) throw new Error('Generation API error');
      const data = await res.json();
      setActiveJobId(data.job_id);
    } catch (err) {
      console.error('Generation dispatch failed:', err);
      alert('Failed to dispatch generation job. Ensure video_service API server is running on http://localhost:8090');
      setIsSubmitting(false);
    }
  };

  const getStatusBadge = () => {
    if (!jobStatus) return null;

    switch (jobStatus.status) {
      case 'Queued':
        return (
          <div className="flex items-center gap-2 bg-amber-500/20 text-amber-300 px-3 py-1.5 rounded-full border border-amber-500/40 text-xs font-bold">
            <Clock className="w-4 h-4 animate-spin" />
            <span>Queued in Celery Task Buffer</span>
          </div>
        );
      case 'Synthesizing Frames':
        return (
          <div className="flex items-center gap-2 bg-cyan-500/20 text-cyan-300 px-3 py-1.5 rounded-full border border-cyan-500/40 text-xs font-bold">
            <Cpu className="w-4 h-4 animate-pulse" />
            <span>Synthesizing Frames via {modelGateway}</span>
          </div>
        );
      case 'Optimizing via FFmpeg (H.264)':
        return (
          <div className="flex items-center gap-2 bg-purple-500/20 text-purple-300 px-3 py-1.5 rounded-full border border-purple-500/40 text-xs font-bold">
            <Film className="w-4 h-4 animate-spin" />
            <span>Optimizing via FFmpeg (H.264 yuv420p +faststart)</span>
          </div>
        );
      case 'Completed':
        return (
          <div className="flex items-center gap-2 bg-emerald-500/20 text-emerald-300 px-3 py-1.5 rounded-full border border-emerald-500/40 text-xs font-bold">
            <CheckCircle2 className="w-4 h-4" />
            <span>Transcoding Complete • Universal Playback Ready</span>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between selection:bg-emerald-500 selection:text-slate-950">
      
      {/* 1. Header Bar */}
      <header className="border-b border-slate-800 bg-slate-900/60 backdrop-blur-md px-8 py-5 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-400 to-emerald-600 p-0.5 shadow-lg shadow-emerald-500/30 flex items-center justify-center">
              <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center text-emerald-400">
                <Video className="w-5 h-5" />
              </div>
            </div>
            <div>
              <h1 className="font-extrabold text-xl tracking-tight text-white">AI Video Generation Studio</h1>
              <p className="text-xs text-slate-400 font-medium">FastAPI + Celery + FFmpeg Transcoding + Universal Device Playback</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 bg-slate-800/80 px-3.5 py-1.5 rounded-full border border-slate-700 text-xs text-emerald-400 font-bold">
              <ShieldCheck className="w-4 h-4" />
              <span>H.264 Main Profile 4.1 (+faststart)</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Studio Body */}
      <main className="max-w-6xl mx-auto px-6 py-10 w-full flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Prompt Configurator & Controls (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-extrabold text-white">
                <Sparkles className="w-4.5 h-4.5 text-emerald-400" />
                <span>Agronomic Realism Prompt Specification</span>
              </div>
              <button
                onClick={() => setPrompt(DEFAULT_PROMPT)}
                className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold"
              >
                Reset Default Prompt
              </button>
            </div>

            {/* Prompt Textarea */}
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              rows={8}
              className="w-full bg-slate-950 text-slate-200 text-xs leading-relaxed p-4 rounded-2xl border border-slate-800 focus:border-emerald-500 outline-none transition-all resize-none font-mono"
              placeholder="Inject cinematic footage generation prompt..."
            />

            {/* Model Gateway & Parameters */}
            <div className="grid grid-cols-2 gap-4 pt-2">
              <div>
                <label className="text-xs font-bold text-slate-400 block mb-1.5">Model Gateway</label>
                <select
                  value={modelGateway}
                  onChange={(e) => setModelGateway(e.target.value)}
                  className="w-full bg-slate-950 text-slate-200 text-xs p-3 rounded-xl border border-slate-800 outline-none focus:border-emerald-500 font-semibold"
                >
                  <option value="fal-ai/kling">Fal.ai Kling 1.5 Gateway</option>
                  <option value="fal-ai/minimax">Fal.ai MiniMax Video 01</option>
                  <option value="vertex-ai/veo">Google Cloud Vertex AI Veo</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-400 block mb-1.5">Transcode Settings</label>
                <div className="bg-slate-950 text-slate-300 text-xs p-3 rounded-xl border border-slate-800 font-mono font-semibold">
                  1080p 30fps • yuv420p
                </div>
              </div>
            </div>

            {/* Generate Trigger Button */}
            <button
              onClick={handleGenerateClick}
              disabled={isSubmitting || !prompt.trim()}
              className="w-full py-4 bg-emerald-500 hover:bg-emerald-400 active:bg-emerald-600 disabled:opacity-50 text-slate-950 font-black text-base rounded-2xl shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2 transition-all group"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Processing Video Job...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                  <span>Generate 4K Video</span>
                </>
              )}
            </button>
          </div>

          {/* Device Playback Compatibility Specs Card */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
              <Layers className="w-4 h-4 text-emerald-400" />
              <span>Universal Hardware Playback Transcoder Settings</span>
            </div>
            <div className="grid grid-cols-3 gap-2 text-[11px] font-mono text-slate-400">
              <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800/80">
                <span className="text-slate-500 block">Codec</span>
                <span className="text-slate-200 font-bold">libx264 (H.264)</span>
              </div>
              <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800/80">
                <span className="text-slate-500 block">Profile/Level</span>
                <span className="text-slate-200 font-bold">Main 4.1 yuv420p</span>
              </div>
              <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800/80">
                <span className="text-slate-500 block">Movflag</span>
                <span className="text-emerald-400 font-bold">+faststart</span>
              </div>
            </div>
          </div>

        </div>

        {/* Right Column: Real-time Job Polling & Video Player (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Job Status Polling Widget */}
          {jobStatus && (
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-4 animate-fadeIn">
              <div className="flex items-center justify-between">
                <div className="text-xs font-bold text-slate-400">Asynchronous Job Polling</div>
                {getStatusBadge()}
              </div>

              {/* Progress Bar */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold text-slate-300">
                  <span>Progress</span>
                  <span className="text-emerald-400">{jobStatus.progress}%</span>
                </div>
                <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden p-0.5 border border-slate-800">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-500"
                    style={{ width: `${jobStatus.progress}%` }}
                  ></div>
                </div>
              </div>
            </div>
          )}

          {/* HTML5 Video Player Container */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <Film className="w-4.5 h-4.5 text-emerald-400" />
                <span>Hardware-Accelerated Video Player</span>
              </div>
              {jobStatus?.status === 'Completed' && (
                <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
                  1080p 30fps Ready
                </span>
              )}
            </div>

            {/* Video Player Box */}
            <div className="relative aspect-video rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 flex items-center justify-center">
              {jobStatus?.status === 'Completed' && jobStatus?.video_url ? (
                <video
                  src={`${API_BASE}${jobStatus.video_url}`}
                  controls
                  autoPlay
                  playsInline
                  preload="metadata"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="text-center p-6 space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-600 mx-auto">
                    <Play className="w-6 h-6" />
                  </div>
                  <div className="text-xs text-slate-500 font-medium">
                    {isSubmitting
                      ? 'Synthesizing frames & transcoding H.264...'
                      : 'Trigger generation to stream hardware-accelerated MP4'}
                  </div>
                </div>
              )}
            </div>

            {/* Download Button */}
            {jobStatus?.status === 'Completed' && jobStatus?.video_url && (
              <a
                href={`${API_BASE}${jobStatus.video_url}`}
                download
                className="w-full py-3.5 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-xl border border-slate-700 flex items-center justify-center gap-2 transition-all"
              >
                <Download className="w-4 h-4 text-emerald-400" />
                <span>Download Transcoded MP4 (H.264 +faststart)</span>
              </a>
            )}
          </div>

        </div>

      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 py-6 text-center text-xs text-slate-600 font-medium">
        AI Video Generation Engine • Universal Device Playback • FastAPI & Celery Architecture
      </footer>

    </div>
  );
}
