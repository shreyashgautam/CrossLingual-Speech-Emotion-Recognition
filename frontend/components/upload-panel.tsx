"use client";

import { ChangeEvent, useRef } from "react";
import { AudioLines, FileUp, Mic, Sparkles, StopCircle } from "lucide-react";
import clsx from "clsx";

type UploadPanelProps = {
  file: File | null;
  onFileSelect: (file: File | null) => void;
  isRecording: boolean;
  recordingElapsed: number;
  onStartRecording: () => void;
  onStopRecording: () => void;
};

export function UploadPanel({
  file,
  onFileSelect,
  isRecording,
  recordingElapsed,
  onStartRecording,
  onStopRecording
}: UploadPanelProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    onFileSelect(event.target.files?.[0] ?? null);
  };

  return (
    <div
      className={clsx(
        "group relative flex min-h-72 w-full flex-col justify-between overflow-hidden rounded-[2rem] border border-amber-900/10 bg-[rgba(255,252,246,0.88)] p-6 text-left shadow-[0_20px_50px_rgba(148,120,90,0.1)] backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:border-cyan-300/40",
        file && "border-emerald-300/50"
      )}
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(56,189,248,0.18),transparent_34%),radial-gradient(circle_at_bottom_right,rgba(74,222,128,0.14),transparent_26%)]" />
      <input
        ref={inputRef}
        type="file"
        accept="audio/*"
        className="hidden"
        onChange={handleFileChange}
      />

      <div className="relative flex items-center justify-between">
        <div className="rounded-full border border-amber-900/10 bg-white/80 p-3">
          <FileUp className="h-6 w-6 text-cyan-200" />
        </div>
        <div className="inline-flex items-center gap-2 rounded-full border border-amber-900/10 bg-orange-50 px-3 py-1 text-xs uppercase tracking-[0.3em] text-slate-600">
          <Sparkles className="h-3.5 w-3.5" />
          Agent Ready
        </div>
      </div>

      <div className="relative mt-6 space-y-4">
        <div>
          <p className="text-sm uppercase tracking-[0.4em] text-slate-500">Audio input</p>
          <h2 className="mt-3 max-w-xl text-3xl font-semibold leading-tight text-slate-900">
            Upload a sample or speak live and let the agent decide the path.
          </h2>
        </div>
        <p className="max-w-2xl text-sm leading-7 text-slate-600">
          This interface now supports both file uploads and direct microphone capture, so your demo can
          feel more interactive and presentation-ready.
        </p>
      </div>

      <div className="relative mt-6 space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="rounded-[1.4rem] border border-amber-900/10 bg-white/75 px-4 py-4 text-left transition hover:border-cyan-300/30"
          >
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-cyan-100 p-2">
                <FileUp className="h-5 w-5 text-cyan-200" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-900">Upload file</p>
                <p className="text-xs text-slate-500">Browse MP3, WAV, M4A, or WebM audio</p>
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={isRecording ? onStopRecording : onStartRecording}
            className={clsx(
              "rounded-[1.4rem] border px-4 py-4 text-left transition",
              isRecording
                ? "border-rose-300/30 bg-rose-400/12 hover:bg-rose-400/18"
                : "border-amber-900/10 bg-white/75 hover:border-emerald-300/30"
            )}
          >
            <div className="flex items-center gap-3">
              <div className={clsx("rounded-full p-2", isRecording ? "bg-rose-400/15" : "bg-emerald-400/12")}>
                {isRecording ? (
                  <StopCircle className="h-5 w-5 text-rose-200" />
                ) : (
                  <Mic className="h-5 w-5 text-emerald-200" />
                )}
              </div>
              <div>
                <p className="text-sm font-medium text-slate-900">
                  {isRecording ? "Stop recording" : "Record with mic"}
                </p>
                <p className="text-xs text-slate-500">
                  {isRecording ? `Recording ${formatElapsed(recordingElapsed)}` : "Capture a fresh voice sample"}
                </p>
              </div>
            </div>
          </button>
        </div>

        <div className="flex items-center justify-between gap-4 rounded-[1.5rem] border border-amber-900/10 bg-white/80 px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="rounded-full bg-emerald-400/12 p-2">
              <AudioLines className="h-5 w-5 text-emerald-300" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-900">{file?.name ?? "No audio selected yet"}</p>
              <p className="text-xs text-slate-500">
                {file ? `${(file.size / 1024 / 1024).toFixed(2)} MB ready for analysis` : "Upload or record a fresh sample"}
              </p>
            </div>
          </div>
          <span className="text-xs uppercase tracking-[0.3em] text-slate-500">
            {isRecording ? "Listening" : "Ready"}
          </span>
        </div>
      </div>
    </div>
  );
}

function formatElapsed(seconds: number) {
  const mins = Math.floor(seconds / 60)
    .toString()
    .padStart(2, "0");
  const secs = Math.floor(seconds % 60)
    .toString()
    .padStart(2, "0");
  return `${mins}:${secs}`;
}
