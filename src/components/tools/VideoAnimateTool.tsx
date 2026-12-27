import React, { useEffect, useState } from 'react';
import { Download, Film, Upload } from 'lucide-react';

export const VideoAnimateTool: React.FC = () => {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [prompt, setPrompt] = useState(
    'Slow orbital drone camera pan forward with drifting volumetric clouds and pulsing cyan navigation lights'
  );
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16'>('16:9');
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      if (videoUrl) URL.revokeObjectURL(videoUrl);
    };
  }, [previewUrl, videoUrl]);

  const onSelectFile = (file: File | null) => {
    if (!file) return;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleAnimate = async () => {
    if (!imageFile) {
      setError('Upload a PNG, JPEG, or WEBP reference image first.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const form = new FormData();
      form.append('image', imageFile);
      form.append('prompt', prompt);
      form.append('aspectRatio', aspectRatio);

      const res = await fetch('/api/video/animate', { method: 'POST', body: form });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({ error: `Video failed (${res.status})` }));
        throw new Error(errData.error || `Video generation failed (${res.status})`);
      }

      const blob = await res.blob();
      if (videoUrl) URL.revokeObjectURL(videoUrl);
      setVideoUrl(URL.createObjectURL(blob));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Animation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-full grid grid-cols-[360px_1fr] gap-2 min-h-0">
      <div className="bg-[#0b1016] border border-[#1a2835] p-3 flex flex-col gap-3">
        <div className="border-b border-[#182430] pb-1.5 font-mono-hud text-[10px] text-[#76d4eb] uppercase tracking-widest flex items-center gap-1.5">
          <Film className="w-3.5 h-3.5" /> ANIMATE IMAGES INTO VIDEO
        </div>

        <label className="p-3 border border-dashed border-[#2c4457] bg-[#070b10] hover:border-[#76d4eb] cursor-pointer text-center space-y-1">
          <Upload className="w-5 h-5 mx-auto text-[#76d4eb]" />
          <div className="text-[11px] font-mono-hud text-[#d6e3eb] truncate">
            {imageFile ? imageFile.name : 'Upload source photo (PNG/JPEG/WEBP)'}
          </div>
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="hidden"
            onChange={(e) => onSelectFile(e.target.files?.[0] || null)}
          />
        </label>

        {previewUrl && (
          <img src={previewUrl} alt="Source frame" className="h-28 w-full object-cover border border-[#1d2e3d]" />
        )}

        <div className="space-y-1">
          <label className="text-[9.5px] font-mono-hud text-[#6f8596]">MOTION DIRECTION</label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={3}
            className="w-full bg-[#070b10] border border-[#1e2f3d] p-2 text-[11px] font-mono-hud text-[#d6e3eb]"
          />
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          {(['16:9', '9:16'] as const).map((ar) => (
            <button
              key={ar}
              type="button"
              onClick={() => setAspectRatio(ar)}
              className={`py-1.5 text-[10px] font-mono-hud border cursor-pointer ${
                aspectRatio === ar
                  ? 'bg-[#76d4eb] border-[#76d4eb] text-[#071017] font-bold'
                  : 'border-[#223444] text-[#8aa4b8]'
              }`}
            >
              {ar} ASPECT
            </button>
          ))}
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={() => void handleAnimate()}
          className="py-2 bg-[#76d4eb] text-[#071017] font-hud font-bold text-xs tracking-wider uppercase cursor-pointer hover:bg-[#9be8fa] disabled:opacity-50"
        >
          {loading ? 'RENDERING VIDEO...' : 'GENERATE VIDEO'}
        </button>

        {error && (
          <div className="p-2 bg-[#210b08] border border-[#e85527] text-[10px] font-mono-hud text-[#ffb199]">
            {error}
          </div>
        )}
      </div>

      <div className="bg-[#070b10] border border-[#1a2835] p-3 flex flex-col min-h-0">
        <div className="flex items-center justify-between text-[10px] font-mono-hud text-[#6f8596] pb-2 border-b border-[#14202b]">
          <span>GENERATED MP4 PLAYBACK (gemini-omni-1.2-flash)</span>
          {videoUrl && (
            <a href={videoUrl} download="animated-telemetry.mp4" className="text-[#76d4eb] flex items-center gap-1 hover:underline">
              <Download className="w-3 h-3" /> DOWNLOAD MP4
            </a>
          )}
        </div>
        <div className="flex-1 min-h-0 flex items-center justify-center bg-[#04070a]">
          {videoUrl ? (
            <video src={videoUrl} controls autoPlay loop className="max-w-full max-h-full" />
          ) : (
            <div className="text-[11px] font-mono-hud text-[#5c7282] text-center max-w-sm p-6">
              Upload a still image, specify camera/motion direction, and generate an animated MP4 clip.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
