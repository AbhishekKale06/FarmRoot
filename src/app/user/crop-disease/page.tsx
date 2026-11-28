"use client";

import React, { useState, useRef, useCallback } from "react";
import axios from "axios";
import {
  IconLeaf,
  IconUpload,
  IconX,
  IconAlertTriangle,
  IconCircleCheck,
  IconMicroscope,
  IconPlant,
  IconInfoCircle,
  IconRefresh,
  IconBroadcast,
} from "@tabler/icons-react";

interface Prediction {
  label: string;
  confidence: number;
}

interface Result {
  disease: string;
  confidence: number;
  description: string;
  treatment: string;
  severity: "none" | "medium" | "high";
  all_predictions: Prediction[];
}

const severityConfig = {
  none: {
    label: "Healthy",
    bg: "bg-emerald-50",
    border: "border-emerald-200",
    badge: "bg-emerald-100 text-emerald-700",
    icon: <IconCircleCheck size={22} className="text-emerald-600" />,
    bar: "bg-emerald-500",
  },
  medium: {
    label: "Moderate",
    bg: "bg-amber-50",
    border: "border-amber-200",
    badge: "bg-amber-100 text-amber-700",
    icon: <IconAlertTriangle size={22} className="text-amber-500" />,
    bar: "bg-amber-500",
  },
  high: {
    label: "Severe",
    bg: "bg-red-50",
    border: "border-red-200",
    badge: "bg-red-100 text-red-700",
    icon: <IconAlertTriangle size={22} className="text-red-500" />,
    bar: "bg-red-500",
  },
};

export default function CropDiseasePage() {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      setError("Please upload a valid image file (JPG, PNG, WEBP).");
      return;
    }
    setError(null);
    setResult(null);
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, []);

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(true);
  };

  const onDragLeave = () => setDragging(false);

  const handleAnalyze = async () => {
    if (!imageFile) return;
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const form = new FormData();
      form.append("image", imageFile);
      const res = await axios.post("/api/crop-disease", form);
      setResult(res.data);
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.error ||
            "Prediction service unavailable. Make sure the Python API is running."
        );
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setImageFile(null);
    setImagePreview(null);
    setResult(null);
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const sev = result ? severityConfig[result.severity] : null;

  return (
    <div className="px-4 md:px-8 py-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/20">
            <IconMicroscope size={22} className="text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-black text-gray-900 tracking-tight">
              Crop Leaf Analysis
            </h1>
            <p className="text-sm text-gray-500 font-medium">
              Upload a crop leaf image to detect diseases instantly using AI
            </p>
          </div>
          <div className="ml-auto">
            <button
              onClick={() => window.open("http://192.168.4.1", "_blank")}
              className="flex items-center gap-2 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold shadow-lg shadow-red-200 transition-all hover:scale-105 active:scale-95 text-sm"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
              </span>
              <IconBroadcast size={18} />
              Live Monitoring
            </button>
          </div>
        </div>

        {/* Info banner */}
        <div className="mt-4 flex items-start gap-3 bg-primary/5 border border-primary/20 rounded-2xl p-4">
          <IconInfoCircle size={18} className="text-primary mt-0.5 shrink-0" />
          <p className="text-xs text-gray-600 font-medium leading-relaxed">
            Our AI model analyzes crop leaf images to detect diseases such as{" "}
            <span className="text-primary font-bold">Bacterial Spot</span>,{" "}
            <span className="text-primary font-bold">Early Blight</span>,{" "}
            <span className="text-primary font-bold">Leaf Mold</span>, and{" "}
            <span className="text-primary font-bold">Target Spot</span> — and
            confirms if your plant is{" "}
            <span className="text-primary font-bold">Healthy</span>.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upload Panel */}
        <div className="space-y-4">
          <div
            onDrop={onDrop}
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
            onClick={() => !imagePreview && inputRef.current?.click()}
            className={`relative rounded-2xl border-2 border-dashed transition-all duration-300 cursor-pointer overflow-hidden
              ${dragging
                ? "border-primary bg-primary/10 scale-[1.01]"
                : imagePreview
                ? "border-primary/30 bg-white cursor-default"
                : "border-gray-200 bg-white hover:border-primary hover:bg-primary/5"
              }`}
            style={{ minHeight: "320px" }}
          >
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
            />

            {imagePreview ? (
              <>
                <img
                  src={imagePreview}
                  alt="Uploaded leaf"
                  className="w-full h-80 object-cover"
                />
                <button
                  onClick={(e) => { e.stopPropagation(); handleReset(); }}
                  className="absolute top-3 right-3 w-8 h-8 bg-white rounded-full shadow-lg flex items-center justify-center hover:bg-red-50 transition-colors border border-gray-100"
                >
                  <IconX size={16} className="text-gray-500" />
                </button>
                <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-sm rounded-xl px-3 py-1.5 border border-gray-100 shadow-sm">
                  <p className="text-xs font-bold text-gray-700 truncate max-w-[200px]">
                    {imageFile?.name}
                  </p>
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center h-80 gap-4 p-6">
                <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center">
                  <IconUpload size={36} className="text-primary" />
                </div>
                <div className="text-center">
                  <p className="text-base font-bold text-gray-700">
                    Drop your crop leaf image here
                  </p>
                  <p className="text-sm text-gray-400 mt-1">
                    or{" "}
                    <span className="text-primary font-bold underline underline-offset-2">
                      click to browse
                    </span>
                  </p>
                  <p className="text-xs text-gray-400 mt-3">
                    Supports JPG, PNG, WEBP
                  </p>
                </div>
                <div className="flex items-center gap-2 mt-2">
                  <IconPlant size={16} className="text-primary/50" />
                  <p className="text-xs text-gray-400 font-medium">
                    Works best with clear, close-up leaf photos
                  </p>
                </div>
              </div>
            )}
          </div>

          {error && (
            <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-xl p-4">
              <IconAlertTriangle size={18} className="text-red-500 mt-0.5 shrink-0" />
              <p className="text-sm text-red-700 font-medium">{error}</p>
            </div>
          )}

          <button
            onClick={handleAnalyze}
            disabled={!imageFile || loading}
            className="w-full flex items-center justify-center gap-3 py-4 rounded-2xl font-black text-white transition-all duration-200
              disabled:opacity-50 disabled:cursor-not-allowed
              bg-primary hover:bg-[#1b5e20] shadow-lg shadow-primary/20 hover:shadow-primary/30 hover:scale-[1.01] active:scale-[0.99]"
          >
            {loading ? (
              <>
                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Analyzing Leaf...
              </>
            ) : (
              <>
                <IconMicroscope size={20} />
                Analyze Leaf
              </>
            )}
          </button>

          {result && (
            <button
              onClick={handleReset}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl font-bold text-gray-500 border-2 border-gray-200 hover:border-primary hover:text-primary transition-all"
            >
              <IconRefresh size={18} />
              Analyze Another Leaf
            </button>
          )}
        </div>

        {/* Results Panel */}
        <div>
          {!result && !loading && (
            <div className="h-full flex flex-col items-center justify-center bg-white rounded-2xl border-2 border-dashed border-gray-200 p-10 text-center gap-4">
              <div className="w-20 h-20 bg-gray-50 rounded-2xl flex items-center justify-center">
                <IconLeaf size={40} className="text-gray-300" />
              </div>
              <div>
                <p className="text-base font-bold text-gray-400">
                  Results will appear here
                </p>
                <p className="text-xs text-gray-300 mt-1">
                  Upload an image and click Analyze
                </p>
              </div>
            </div>
          )}

          {loading && (
            <div className="h-full flex flex-col items-center justify-center bg-white rounded-2xl border border-gray-100 shadow-sm p-10 text-center gap-6">
              <div className="relative">
                <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center">
                  <IconMicroscope size={40} className="text-primary animate-pulse" />
                </div>
                <div className="absolute -top-1 -right-1 w-5 h-5 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
              </div>
              <div>
                <p className="text-base font-black text-gray-700">
                  Analyzing your leaf...
                </p>
                <p className="text-xs text-gray-400 mt-1 font-medium">
                  Running AI disease detection model
                </p>
              </div>
            </div>
          )}

          {result && sev && (
            <div className="space-y-4">
              {/* Main Result Card */}
              <div
                className={`rounded-2xl border-2 p-6 ${sev.bg} ${sev.border}`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    {sev.icon}
                    <div>
                      <p className="text-xs font-black uppercase tracking-widest text-gray-500">
                        Detected Condition
                      </p>
                      <h2 className="text-2xl font-black text-gray-900 mt-0.5">
                        {result.disease}
                      </h2>
                    </div>
                  </div>
                  <span
                    className={`text-xs font-black px-3 py-1.5 rounded-full uppercase tracking-widest shrink-0 ${sev.badge}`}
                  >
                    {sev.label}
                  </span>
                </div>

                {/* Confidence */}
                <div className="mt-5">
                  <div className="flex justify-between text-xs font-bold text-gray-500 mb-2">
                    <span>Confidence</span>
                    <span className="text-gray-900">{result.confidence.toFixed(1)}%</span>
                  </div>
                  <div className="w-full bg-white/60 rounded-full h-2.5">
                    <div
                      className={`h-2.5 rounded-full transition-all duration-700 ${sev.bar}`}
                      style={{ width: `${result.confidence}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                <h3 className="text-xs font-black uppercase tracking-widest text-gray-400 mb-2">
                  About This Condition
                </h3>
                <p className="text-sm text-gray-700 font-medium leading-relaxed">
                  {result.description}
                </p>
              </div>

              {/* Treatment */}
              <div className="bg-white rounded-2xl border border-primary/20 shadow-sm p-5">
                <h3 className="text-xs font-black uppercase tracking-widest text-primary mb-2 flex items-center gap-2">
                  <IconLeaf size={14} />
                  Recommended Treatment
                </h3>
                <p className="text-sm text-gray-700 font-medium leading-relaxed">
                  {result.treatment}
                </p>
              </div>

              {/* All Predictions */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                <h3 className="text-xs font-black uppercase tracking-widest text-gray-400 mb-4">
                  Prediction Breakdown
                </h3>
                <div className="space-y-3">
                  {result.all_predictions.map((p, i) => (
                    <div key={i}>
                      <div className="flex justify-between text-xs font-bold text-gray-600 mb-1">
                        <span className={i === 0 ? "text-primary" : ""}>{p.label}</span>
                        <span>{p.confidence.toFixed(1)}%</span>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-1.5">
                        <div
                          className={`h-1.5 rounded-full transition-all duration-500 ${
                            i === 0 ? "bg-primary" : "bg-gray-300"
                          }`}
                          style={{ width: `${p.confidence}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
