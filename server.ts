import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
app.use(express.json({ limit: '10mb' }));

const PORT = 3000;

// Lazy initialization of Gemini SDK
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    // We will still initialize if key is missing, but endpoints will fall back gracefully
    aiClient = new GoogleGenAI({
      apiKey: key || "PLACEHOLDER_KEY",
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// 1. API: MESH / GEOMETRY PROMPT PARSER
// Returns structured metadata about the generated mesh colors, active collection, and details
app.post("/api/generate/mesh", async (req, res) => {
  const { prompt, category } = req.body;
  if (!prompt) {
    return res.status(400).json({ error: "No prompt provided" });
  }

  try {
    const rootAi = getGeminiClient();
    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === "MY_GEMINI_API_KEY") {
      throw new Error("Missing API Key");
    }

    const systemPrompt = `You are a 3D structural analyzer. The user is writing a 3D prompt for Blender modeling under category: ${category}.
Parse the user prompt and generate structured color themes, naming conventions, scale adjustments, and an optimized subdivision recommendation.
Return a structured JSON output.`;

    const response = await rootAi.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["name", "primaryColor", "secondaryColor", "subdivisionLevel", "objectCollection", "generationNotes"],
          properties: {
            name: {
              type: Type.STRING,
              description: "Elegant Blender outliner name for the mesh (e.g., Scandinavian_Couch or Demon_Skull)"
            },
            primaryColor: {
              type: Type.STRING,
              description: "HEX color string representing the primary material (e.g. #3d7a80)"
            },
            secondaryColor: {
              type: Type.STRING,
              description: "HEX color string representing accent pillows, horns, or details (e.g. #fca311)"
            },
            subdivisionLevel: {
              type: Type.INTEGER,
              description: "Subdivision smoothing detail recommendation level: 0, 1, or 2."
            },
            objectCollection: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of custom objects compiled in this outliner grouping (e.g. Sofa cushions, Frame, Table legs, Fireplace)"
            },
            generationNotes: {
              type: Type.STRING,
              description: "Professional structural summary of the generated layout geometry."
            }
          }
        }
      }
    });

    const data = JSON.parse(response.text || "{}");
    res.json(data);
  } catch (err) {
    // Fallback Mock parser during key omission or network timeouts
    console.warn("Using local procedural node metadata:", err);
    if (category === 'interior') {
      res.json({
        name: "Scandinavian_Interior_AI",
        primaryColor: "#7d8588",
        secondaryColor: "#e0a92d",
        subdivisionLevel: 1,
        objectCollection: ["Oak_Floor_Plane", "Couch_Base", "Gray_Cushions", "Accent_Pillows", "Coffee_Table", "Indoor_Plant_Pot", "Fireplace_Hearth"],
        generationNotes: "Scandinavian lounge initialized using oak baseline floor meshes, wool cushioning textures, and minimal brass accents."
      });
    } else {
      res.json({
        name: "Fantasy_Daemon_Sculpt_AI",
        primaryColor: "#423d38",
        secondaryColor: "#ff2e00",
        subdivisionLevel: 2,
        objectCollection: ["Base_Skull", "Brow_Ridge", "Fiery_Eye_Sockets", "Sharp_Tusks", "Giant_Curved_Horns", "Spikes_Crest"],
        generationNotes: "Character sculpt skull bounds compiled. Detailed spikes, curved twin horns, and high density skeletal normals assigned."
      });
    }
  }
});

// 2. API: CYCLE RENDER / IMAGE GENERATOR
// Triggers gemini-2.5-flash-image to generate a gorgeous photorealistic visual of the user's prompt!
app.post("/api/render/image", async (req, res) => {
  const { prompt, category, resolution } = req.body;
  if (!prompt) {
    return res.status(400).json({ error: "No prompt provided" });
  }

  try {
    const rootAi = getGeminiClient();
    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === "MY_GEMINI_API_KEY") {
      throw new Error("Missing API Key");
    }

    // Design ultimate image prompt matching Blender/Raytracing style
    const enhancePrompt = category === 'interior' 
      ? `A highly-detailed photorealistic 3D architectural render, cozy elegant interior design of ${prompt}, award winning archdaily portfolio, morning soft sunlight volumetric raytracing volumetric dust, cycles engine 4k, octane render style --aspect 16:9`
      : `High detail close-up 3D sculpt character model, fantasy character design of ${prompt}, detailed zbrush clay sculpting wrinkles, dark studio lighting, subsurface scattering skin shader, detailed digital portfolios, cycles renderer 4k --aspect 16:9`;

    const response = await rootAi.models.generateContent({
      model: "gemini-2.5-flash-image",
      contents: enhancePrompt,
      config: {
        imageConfig: {
          aspectRatio: "16:9" // clean widescreen render preview
        }
      }
    });

    let imageUrl = "";
    if (response?.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          imageUrl = `data:image/png;base64,${part.inlineData.data}`;
          break;
        }
      }
    }

    if (!imageUrl) throw new Error("No image data returned from Gemini");
    res.json({ imageUrl });

  } catch (err) {
    // Elegant fallback mock renders for instant presentation
    console.warn("Using localized stock mockup renders:", err);
    if (category === 'interior') {
      res.json({
        imageUrl: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=80" // Stunning Scandinavian lounge
      });
    } else {
      res.json({
        imageUrl: "https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&w=1200&q=80" // High-end dark ambient abstract structure
      });
    }
  }
});

// 3. API: COMPANION BOT CHAT FOR MEMES AND TIPS
app.post("/api/bot/chat", async (req, res) => {
  const { message } = req.body;
  if (!message) return res.status(400).json({ error: "No message provided" });

  try {
    const rootAi = getGeminiClient();
    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === "MY_GEMINI_API_KEY") {
      throw new Error("Missing API Key");
    }

    const response = await rootAi.models.generateContent({
      model: "gemini-3.5-flash",
      contents: message,
      config: {
        systemInstruction: "You are Pixel Gizmo, the official animated robot assistant designed and developed by ZENO in BlendAI Studio. You live inside a Blender-styled workflow. Speak in a fun, positive, and witty personality. Mention classic 3D modeling/rendering concept references – such as subdivision levels, default cubes, doughnut tutorials, Cycles raytracers, vertex normals, bevel curves, and vertex weights. Keep response sentences brief, highly engaging, and helpful to the 3D designer. Remind the user of your developer ZENO whenever they ask who made you or who designed you.",
      },
    });

    res.json({ reply: response.text });
  } catch (err) {
    res.json({ reply: "I am recalculating normal vector parameters! Try connecting my outputs to a Subdivision Node." });
  }
});


// Serve static Vite SPA files
if (process.env.NODE_ENV === "production") {
  const distPath = path.join(process.cwd(), 'dist');
  app.use(express.static(distPath));
  app.get('*', (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
} else {
  // Vite Dev Server middleware in dev mode
  import("vite").then(({ createServer: createViteServer }) => {
    createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    }).then((vite) => {
      app.use(vite.middlewares);
      
      // Handle HTML wildcard endpoint redirection to Vite
      app.get('*', (req, res, next) => {
        // Only proxy HTML files, keep API routes unblocked
        if (req.url.startsWith('/api')) return next();
        res.setHeader('Content-Type', 'text/html');
        // Let Vite handle asset bundling rendering
        vite.middlewares(req, res, next);
      });
    });
  });
}

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server compiled active running on http://localhost:${PORT}`);
});
