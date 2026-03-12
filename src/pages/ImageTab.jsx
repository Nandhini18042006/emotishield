// ─── EmotiShield Image Scanner Tab ────────────────────────────────────────────
// ImageTab.jsx - Local image analysis using TensorFlow.js

import { useRef, useState, useEffect } from "react";
import { SeverityBadge, CARD, BORDER } from "../components/ui.jsx";
import { loadModel, analyzeImage, isModelReady } from "../utils/imageAnalyzer.js";

export default function ImageTab({ imgPreview, imgResult, analyzing, setImgPreview, setImgResult, setAnalyzing, onIncident }) {
  const fileRef = useRef(null);
  const imgRef = useRef(null);
  const [modelLoading, setModelLoading] = useState(true);
  const [modelStatus, setModelStatus] = useState("Loading AI model...");

  // Load model on component mount
  useEffect(() => {
    async function initModel() {
      try {
        setModelStatus("Loading AI model (this may take a moment)...");
        await loadModel();
        setModelStatus("Model ready - AI analysis enabled");
        setModelLoading(false);
      } catch (error) {
        setModelStatus("Failed to load AI model. Analysis may not work correctly.");
        setModelLoading(false);
        console.error("Model load error:", error);
      }
    }
    initModel();
  }, []);

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    e.target.value = "";
    
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const dataUrl = ev.target.result;
      setImgPreview(dataUrl);
      setImgResult(null);
      setAnalyzing(true);
      
      try {
        // Wait for model to be ready
        if (!isModelReady()) {
          await loadModel();
        }
        
        // Create image element for analysis
        const img = new Image();
        img.src = dataUrl;
        
        await new Promise((resolve, reject) => {
          img.onload = resolve;
          img.onerror = reject;
        });
        
        // Analyze the image
        const result = await analyzeImage(img);
        setImgResult(result);
        
        if (result.is_harmful) {
          onIncident(result);
        }
      } catch (error) {
        console.error("Analysis error:", error);
        setImgResult({
          is_harmful: false,
          severity: "SAFE",
          categories: [],
          summary: "Analysis failed. Please try again.",
          confidence: "LOW"
        });
      }
      
      setAnalyzing(false);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="image-tab-content" style={{ flex: 1, overflowY: "auto", padding: 32 }}>
      <h2 style={{ fontWeight: 800, fontSize: 22, marginBottom: 8 }}>🖼️ Image Scanner</h2>
      <p style={{ color: "rgba(255,255,255,0.4)", fontSize: 14, marginBottom: 24 }}>
        Upload any image — Local AI will analyze it for weapons and harmful content.
      </p>

      {/* Model Status */}
      <div style={{ 
        marginBottom: 20, 
        padding: "12px 16px", 
        background: modelLoading ? "rgba(124,58,237,0.1)" : "rgba(34,197,94,0.1)", 
        borderRadius: 10,
        border: `1px solid ${modelLoading ? "rgba(124,58,237,0.3)" : "rgba(34,197,94,0.3)"}`
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 16 }}>{modelLoading ? "⏳" : "✅"}</span>
          <span style={{ fontSize: 13, color: "rgba(255,255,255,0.7)" }}>{modelStatus}</span>
        </div>
      </div>

      {/* Drop zone */}
      <div
        className="drop-zone"
        onClick={() => fileRef.current?.click()}
        style={{
          border: "2px dashed rgba(124,58,237,0.4)", borderRadius: 16,
          padding: "44px 24px", textAlign: "center", cursor: "pointer",
          background: "rgba(124,58,237,0.04)", transition: "border-color 0.2s",
        }}
      >
        <div style={{ fontSize: 44, marginBottom: 10 }}>📤</div>
        <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 6 }}>Click to upload image</div>
        <div style={{ color: "rgba(255,255,255,0.35)", fontSize: 13 }}>JPG, PNG, GIF, WEBP — analyzed locally by AI</div>
      </div>
      <input ref={fileRef} type="file" accept="image/*" onChange={handleUpload} style={{ display: "none" }} />

      {/* Preview + result */}
      {imgPreview && (
        <div className="preview-result-container" style={{ marginTop: 28, display: "flex", gap: 24, flexWrap: "wrap" }}>
          <div className="preview-section" style={{ flexShrink: 0 }}>
            <div style={{ fontSize: 11, color: "rgba(255,255,255,0.35)", marginBottom: 8, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.5 }}>Uploaded Image</div>
            <img ref={imgRef} src={imgPreview} alt="preview" className="preview-image" style={{ maxWidth: 280, maxHeight: 220, borderRadius: 12, border: `1px solid ${BORDER}`, objectFit: "cover", display: "block" }} />
          </div>

          <div className="result-section" style={{ flex: 1, minWidth: 240 }}>
            <div style={{ fontSize: 11, color: "rgba(255,255,255,0.35)", marginBottom: 8, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.5 }}>Analysis Result</div>

            {analyzing && (
              <div style={{ background: CARD, borderRadius: 12, padding: 28, border: `1px solid ${BORDER}`, textAlign: "center" }}>
                <div style={{ fontSize: 32, marginBottom: 10 }}>🔍</div>
                <div style={{ color: "rgba(255,255,255,0.5)", fontSize: 14 }}>AI is analyzing your image…</div>
              </div>
            )}

            {!analyzing && imgResult && (
              <div className="result-box" style={{
                background: imgResult.is_harmful ? "rgba(239,68,68,0.1)" : "rgba(34,197,94,0.08)",
                borderRadius: 12, padding: 20,
                border: `1px solid ${imgResult.is_harmful ? "rgba(239,68,68,0.3)" : "rgba(34,197,94,0.25)"}`,
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10, flexWrap: "wrap" }}>
                  <SeverityBadge severity={imgResult.severity} />
                  <span style={{ fontSize: 12, color: "rgba(255,255,255,0.45)" }}>Confidence: {imgResult.confidence}</span>
                </div>
                <p style={{ fontSize: 14, lineHeight: 1.6, marginBottom: imgResult.categories?.length ? 12 : 0, color: "rgba(255,255,255,0.8)" }}>
                  {imgResult.summary}
                </p>
                {imgResult.categories?.length > 0 && (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {imgResult.categories.map((c, i) => (
                      <span key={i} style={{ background: "rgba(255,255,255,0.07)", borderRadius: 6, padding: "4px 10px", fontSize: 12 }}>⚠️ {c}</span>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Responsive styles */}
      <style>{`
        @media (max-width: 768px) {
          .image-tab-content {
            padding: 20px 16px !important;
          }
          .drop-zone {
            padding: 32px 16px !important;
          }
          .preview-result-container {
            flex-direction: column !important;
            gap: 20px !important;
          }
          .preview-section {
            width: 100% !important;
          }
          .preview-image {
            maxWidth: "100% !important;
            width: 100% !important;
          }
          .result-section {
            minWidth: "100% !important;
          }
        }
        @media (max-width: 480px) {
          .image-tab-content {
            padding: 16px 12px !important;
          }
          .drop-zone {
            padding: 24px 12px !important;
            borderRadius: 12px !important;
          }
          .drop-zone > div:first-child {
            font-size: 36px !important;
          }
          .result-box {
            padding: 16px !important;
          }
        }
      `}</style>
    </div>
  );
}

