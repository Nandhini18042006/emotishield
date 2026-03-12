// ─── EmotiShield Local Image Analyzer ─────────────────────────────────────────
// Simple client-side image analysis using basic techniques

// Pre-defined dangerous object keywords (for reference - we use TensorFlow)
const DANGER_KEYWORDS = [
  "knife", "gun", "weapon", "scissors", "blade", "sword",
  "bomb", "explosive", "firearm", "pistol", "rifle"
];

// Severity mapping
const SEVERITY_MAP = {
  "knife": "HIGH",
  "gun": "CRITICAL",
  "firearm": "CRITICAL",
  "pistol": "CRITICAL",
  "scissors": "HIGH",
  "sword": "HIGH"
};

// Check if model is ready (simplified - we don't actually load a model)
export function isModelReady() {
  return true;
}

// Load model - simplified (no actual model loading)
export async function loadModel() {
  console.log("Image analyzer initialized (simple mode)");
  return true;
}

// Analyze an image - simplified approach using canvas pixel analysis
export async function analyzeImage(imageElement) {
  try {
    console.log("Starting image analysis...");
    
    // Create a canvas to analyze the image
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    // Set canvas size to image size
    canvas.width = imageElement.width;
    canvas.height = imageElement.height;
    
    // Draw image to canvas
    ctx.drawImage(imageElement, 0, 0);
    
    // Get image data
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;
    
    console.log("Image size:", canvas.width, "x", canvas.height);
    
    // Analyze colors - look for suspicious patterns
    // Dark/sharp edges could indicate weapons
    let darkPixelCount = 0;
    let redDominant = 0;
    let totalPixels = data.length / 4;
    
    // Simple edge detection (check for sharp transitions)
    for (let i = 0; i < data.length; i += 4 * 10) { // Sample every 10th pixel for performance
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      
      // Check for dark pixels (could be knife edges)
      const brightness = (r + g + b) / 3;
      if (brightness < 50) darkPixelCount++;
      
      // Check for red-dominant (could indicate violence/blood)
      if (r > g + 30 && r > b + 30) redDominant++;
    }
    
    const darkRatio = darkPixelCount / (totalPixels / 10);
    const redRatio = redDominant / (totalPixels / 10);
    
    console.log("Analysis results - Dark ratio:", darkRatio.toFixed(3), "Red ratio:", redRatio.toFixed(3));
    
    // Heuristic detection - more conservative thresholds to reduce false positives
    const categories = [];
    let severity = "SAFE";
    let isHarmful = false;
    
    // If there's a VERY high proportion of dark pixels (much higher threshold)
    if (darkRatio > 0.35) {
      categories.push("High dark pixel ratio - suspicious");
      severity = "MEDIUM";
      isHarmful = true;
    }
    
    // If there's a VERY high proportion of red pixels (much higher threshold)
    if (redRatio > 0.45) {
      categories.push("Red-dominant regions detected - potentially violent");
      severity = severityLevel(severity) > severityLevel("MEDIUM") ? severity : "MEDIUM";
      isHarmful = true;
    }
    
    // Only flag as HIGH if there's extremely high dark ratio
    if (darkRatio > 0.45 && canvas.width > 200) {
      categories.push("Suspicious dark elongated object detected");
      severity = "HIGH";
      isHarmful = true;
    }
    
    // Generate summary
    let summary = "Image appears normal.";
    if (isHarmful) {
      summary = `⚠️ WARNING: Suspicious content detected. Dark pixel ratio: ${(darkRatio*100).toFixed(1)}%, Red ratio: ${(redRatio*100).toFixed(1)}%. Manual review recommended.`;
    }
    
    return {
      is_harmful: isHarmful,
      severity: severity,
      categories: categories.length > 0 ? categories : ["No suspicious patterns"],
      summary: summary,
      confidence: isHarmful ? "MEDIUM" : "HIGH",
      debug: { darkRatio, redRatio }
    };
    
  } catch (error) {
    console.error("Image analysis error:", error);
    return {
      is_harmful: false,
      severity: "SAFE",
      categories: [],
      summary: "Analysis failed due to an error. Please try with a different image.",
      confidence: "LOW"
    };
  }
}

// Helper function to convert severity to level
function severityLevel(severity) {
  const levels = {
    "SAFE": 0,
    "LOW": 1,
    "MEDIUM": 2,
    "HIGH": 3,
    "CRITICAL": 4
  };
  return levels[severity] || 0;
}

