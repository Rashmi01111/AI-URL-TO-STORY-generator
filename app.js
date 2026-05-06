
// import express from 'express';
// import uniqid from 'uniqid';
// import fs from 'fs';
// import cors from 'cors';
// import path from 'path';
// import { promisify } from 'util';
// import dotenv from "dotenv";
// import axios from 'axios';
// import { GPTScript, RunEventType } from '@gptscript-ai/gptscript';
// import * as cheerio from 'cheerio';
// import sharp from 'sharp';
// import ffmpeg from 'fluent-ffmpeg';
// dotenv.config();

// const gptscript = new GPTScript();
// const app = express();
// app.use(cors());
// app.use(express.json());

// // Serve generated stories and videos
// app.use('/stories', express.static(path.join(process.cwd(), 'stories')));

// const writeFile = promisify(fs.writeFile);

// // Fetch content from URL and extract main text
// async function fetchPageContent(url) {
//   try {
//     const { data } = await axios.get(url, {
//       headers: {
//         'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
//       },
//       timeout: 15000,
//       maxRedirects: 5
//     });
    
//     const $ = cheerio.load(data);
    
//     // Remove unwanted elements
//     $('script, style, nav, footer, .advertisement, .ad, [aria-label="Advertisement"], aside').remove();
    
//     // Extract main text from common content selectors
//     let text = '';
    
//     // Try multiple selectors for better extraction
//     text = $('article').text() || 
//             $('main').text() || 
//             $('[role="main"]').text() || 
//             $('.content').text() ||
//             $('.post-content').text() ||
//             $('body').text();
    
//     if (!text) {
//       console.log('⚠️  Empty content extracted');
//       return null;
//     }
    
//     // Clean up text
//     text = text
//       .replace(/\s+/g, ' ')
//       .replace(/[\n\r]+/g, ' ')
//       .trim()
//       .substring(0, 4000); // Limit to 4000 chars
    
//     console.log(`📝 Extracted content: ${text.substring(0, 100)}...`);
//     return text.length > 150 ? text : null;
//   } catch (err) {
//     console.error('❌ Error fetching page:', err.message);
//     return null;
//   }
// }

// // Generate story parts from content using simple text processing
// function generateStoryFromContent(content) {
//   if (!content || content.length < 100) {
//     return null;
//   }
  
//   // Split into sentences
//   const sentences = content.match(/[^.!?]+[.!?]+/g) || [];
//   if (sentences.length < 3) return null;
  
//   const cleanSentences = sentences.map(s => s.trim()).filter(s => s.length > 10);
//   if (cleanSentences.length < 3) return null;
  
//   // Create 3 parts
//   const part1Sentences = cleanSentences.slice(0, Math.ceil(cleanSentences.length / 3));
//   const part2Sentences = cleanSentences.slice(Math.ceil(cleanSentences.length / 3), Math.ceil(2 * cleanSentences.length / 3));
//   const part3Sentences = cleanSentences.slice(Math.ceil(2 * cleanSentences.length / 3));
  
//   const part1 = part1Sentences.join(' ').substring(0, 250).trim();
//   const part2 = part2Sentences.join(' ').substring(0, 250).trim();
//   const part3 = part3Sentences.join(' ').substring(0, 250).trim();
  
//   if (!part1 || !part2 || !part3) return null;
  
//   return [part1, part2, part3];
// }

// // Sample stories for demo (fallback if fetching fails)
// const SAMPLE_STORIES = [
//   {
//     title: "Artificial Intelligence",
//     parts: [
//       "Artificial Intelligence is transforming how we work and live. Machines can now learn from data, recognize patterns, and make decisions with minimal human guidance. From voice assistants to recommendation engines, AI is everywhere.",
//       "Deep learning models trained on billions of data points can understand images, text, and speech. Companies use AI to improve customer service, detect fraud, and optimize operations. Healthcare AI helps doctors diagnose diseases earlier than ever before.",
//       "As AI becomes more powerful, we must address ethics and bias. Responsible AI development ensures technology benefits everyone fairly. The future depends on creating AI that's trustworthy, transparent, and aligned with human values."
//     ]
//   }
// ];

// // Very small profanity list — extend as needed.
// const PROFANITY = ['fuck','shit','bitch','asshole','cuck','motherfucker','slut'];
// function containsProfanity(text) {
//   if (!text) return false;
//   const t = text.toLowerCase();
//   return PROFANITY.some(w => t.includes(w));
// }

// // Check if ffmpeg is available
// function isFfmpegAvailable() {
//   try {
//     ffmpeg.setFfmpegPath('ffmpeg');
//     return true;
//   } catch (err) {
//     return false;
//   }
// }

// // Generate images from story parts (simple version without ffmpeg)
// async function generateStoryFrames(storyDir, parts) {
//   try {
//     const frameDir = path.join(storyDir, 'frames');
//     fs.mkdirSync(frameDir, { recursive: true });

//     const frames = [];

//     // Create images for each part
//     for (let i = 0; i < parts.length; i++) {
//       const text = parts[i];
//       const frameNumber = i + 1;
      
//       // Wrap text properly
//       const wrappedText = wrapText(text, 35);
      
//       // Create SVG image with text
//       const colors = [
//         { bg: '#667eea', accent: '#764ba2' },
//         { bg: '#f093fb', accent: '#f5576c' },
//         { bg: '#4facfe', accent: '#00f2fe' }
//       ];
//       const color = colors[i % colors.length];
      
//       const svgImage = `
//         <svg width="1280" height="720" xmlns="http://www.w3.org/2000/svg">
//           <defs>
//             <linearGradient id="grad${i}" x1="0%" y1="0%" x2="100%" y2="100%">
//               <stop offset="0%" style="stop-color:${color.bg};stop-opacity:1" />
//               <stop offset="100%" style="stop-color:${color.accent};stop-opacity:1" />
//             </linearGradient>
//           </defs>
//           <rect width="1280" height="720" fill="url(#grad${i})"/>
//           <rect width="1280" height="720" fill="rgba(0,0,0,0.2)"/>
          
//           <text x="640" y="120" font-size="60" font-weight="bold" fill="white" text-anchor="middle" font-family="Arial, sans-serif">
//             Part ${frameNumber}
//           </text>
          
//           <line x1="200" y1="160" x2="1080" y2="160" stroke="rgba(255,255,255,0.3)" stroke-width="2"/>
          
//           ${wrappedText.split('\n').map((line, idx) => 
//             `<text x="640" y="${250 + idx * 80}" font-size="40" fill="white" text-anchor="middle" font-family="Arial, sans-serif" font-weight="500">${escapeXml(line)}</text>`
//           ).join('')}
          
//           <line x1="200" y1="600" x2="1080" y2="600" stroke="rgba(255,255,255,0.3)" stroke-width="2"/>
          
//           <text x="640" y="660" font-size="20" fill="rgba(255,255,255,0.8)" text-anchor="middle" font-family="Arial, sans-serif">
//             📖 Story Part ${frameNumber}
//           </text>
//         </svg>
//       `;

//       const imagePath = path.join(frameDir, `frame-${frameNumber}.png`);
//       await sharp(Buffer.from(svgImage))
//         .png()
//         .toFile(imagePath);
      
//       const frameUrl = `/stories/${path.relative(process.cwd(), imagePath).replace(/\\/g, '/')}`;
//       frames.push(frameUrl);
//       console.log(`✅ Frame ${frameNumber} created`);
//     }

//     return frames;
//   } catch (err) {
//     console.error('❌ Error generating frames:', err.message);
//     throw err;
//   }
// }

// // Helper function to wrap text
// function wrapText(text, maxCharsPerLine) {
//   const words = text.split(' ');
//   const lines = [];
//   let currentLine = '';

//   for (const word of words) {
//     if ((currentLine + word).length > maxCharsPerLine) {
//       if (currentLine) lines.push(currentLine.trim());
//       currentLine = word;
//     } else {
//       currentLine += (currentLine ? ' ' : '') + word;
//     }
//   }
//   if (currentLine) lines.push(currentLine.trim());
//   return lines.slice(0, 4).join('\n'); // Limit to 4 lines
// }

// // Helper function to escape XML
// function escapeXml(str) {
//   return str.replace(/[<>&'"]/g, (c) => {
//     switch (c) {
//       case '<': return '&lt;';
//       case '>': return '&gt;';
//       case '&': return '&amp;';
//       case "'": return '&apos;';
//       case '"': return '&quot;';
//       default: return c;
//     }
//   });
// }

// app.get('/test', (req, res) => {
//   return res.json('ok');
// });

// app.get('/create-story', async (req, res) => {
//   try {
//     const url = req.query.url;
//     const dir = uniqid();
//     const path = `./stories/${dir}`;

//     // Create a directory for this story
//     fs.mkdirSync(path, { recursive: true });
//     console.log({ url });

//     // Validate URL parameter
//     if (!url) {
//       return res.status(400).json({ error: 'Missing required `url` query parameter' });
//     }
//     try {
//       // Basic URL validation
//       new URL(url);
//     } catch (e) {
//       return res.status(400).json({ error: 'Invalid URL provided' });
//     }

//     // ✅ Added missing comma here
//     const opts = {
//       input: `--url ${url} --dir ${dir}`,
//       disableCache: true,
//     };

//     console.log('about to run story.gpt');
//     const run = await gptscript.run('./story.gpt', opts);
//     console.log('awaiting result');

//     // Listen for events
//     run.on(RunEventType.Event, (ev) => {
//       if (ev.type === RunEventType.CallFinish && ev.output) {
//         console.log(ev.output);
//       }
//     });

//     const result = await run.text();

//     // Try to parse JSON result from the script; if not JSON, return raw text
//     try {
//       const parsed = JSON.parse(result);
//       return res.json(parsed);
//     } catch (e) {
//       return res.json({ text: result });
//     }
//   } catch (err) {
//     console.error(err);
//     return res.status(500).json({ error: 'Failed to create story' });
//   }
// });

// // New endpoint: create a story and save parts as text files
// app.post('/create-video', async (req, res) => {
//   try {
//     const url = req.query.url;
//     if (!url) return res.status(400).json({ error: 'Missing required `url` query parameter' });
//     try { new URL(url); } catch (e) { return res.status(400).json({ error: 'Invalid URL provided' }); }

//     const dir = uniqid();
//     const storyDir = `./stories/${dir}`;
//     fs.mkdirSync(storyDir, { recursive: true });

//     console.log(`📖 Fetching content from: ${url}`);
    
//     // Try to fetch real content from URL
//     let content = await fetchPageContent(url);
//     let parts = null;
//     let title = 'Web Article';

//     if (content) {
//       console.log(`✅ Content fetched (${content.length} chars)`);
//       parts = generateStoryFromContent(content);
//       if (parts) {
//         console.log(`✅ Story generated from page content`);
//       }
//     }

//     // Fallback to sample story if fetching or generation fails
//     if (!parts) {
//       console.log(`⚠️  Using fallback sample story`);
//       const story = SAMPLE_STORIES[Math.floor(Math.random() * SAMPLE_STORIES.length)];
//       parts = story.parts;
//       title = story.title;
//     }

//     // Check for profanity
//     if (parts.some(p => containsProfanity(p))) {
//       return res.status(400).json({ error: 'Generated content failed safety checks' });
//     }

//     // Save each part as a text file
//     const savedFiles = [];
//     for (let i = 0; i < parts.length; i++) {
//       const idx = i + 1;
//       const text = parts[i].trim();
//       const textPath = path.join(storyDir, `story-part${idx}.txt`);
//       await writeFile(textPath, text, 'utf8');
//       savedFiles.push(`story-part${idx}.txt`);
//       console.log(`Saved: ${textPath}`);
//     }

//     // Create a simple video info JSON file
//     const videoInfoPath = path.join(storyDir, 'video-info.json');
//     await writeFile(videoInfoPath, JSON.stringify({ 
//       parts, 
//       files: savedFiles,
//       timestamp: new Date().toISOString(),
//       source: url,
//       title
//     }, null, 2), 'utf8');

//     // Generate story frames (animated slideshow)
//     console.log(`🎬 Generating story frames for: ${dir}`);
//     let frameUrls = [];
//     try {
//       frameUrls = await generateStoryFrames(storyDir, parts);
//       console.log(`✅ Story frames generated successfully - ${frameUrls.length} frames`);
//     } catch (frameErr) {
//       console.warn(`⚠️  Frame generation failed: ${frameErr.message}`);
//     }

//     console.log(`✅ Story created successfully: ${dir}`);
//     return res.json({ 
//       success: true,
//       dir, 
//       parts,
//       files: savedFiles,
//       title,
//       videoInfo: `/stories/${dir}/video-info.json`,
//       frames: frameUrls,
//       hasFrames: frameUrls.length > 0
//     });
//   } catch (err) {
//     console.error('Error in /create-video:', err);
//     return res.status(500).json({ error: 'Failed to create story', details: String(err) });
//   }
// });

// app.listen(8080, () => console.log(`✅ Server listening on port 8080\n📝 Try: http://localhost:5174 (frontend) or POST to http://localhost:8080/create-video?url=https://example.com`));


import express from 'express';
import uniqid from 'uniqid';
import fs from 'fs';
import cors from 'cors';
import path from 'path';
import { promisify } from 'util';
import dotenv from "dotenv";
import axios from 'axios';
import { GPTScript, RunEventType } from '@gptscript-ai/gptscript';
import * as cheerio from 'cheerio';
import sharp from 'sharp';
import ffmpeg from 'fluent-ffmpeg';

dotenv.config();

const gptscript = new GPTScript();
const app = express();
app.use(cors());
app.use(express.json());

// PORT and Base URL configuration
const PORT = 8080;
const BASE_URL = `http://localhost:${PORT}`;

// Groq API Configuration
const GROQ_API_KEY = process.env.GROQ_API_KEY;
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

if (!GROQ_API_KEY) {
  console.warn('⚠️  GROQ_API_KEY not found in .env file');
}

// Serve generated stories - Fixed Path
app.use('/stories', express.static(path.join(process.cwd(), 'stories')));

const writeFile = promisify(fs.writeFile);

// Groq API Call - Generate story from prompt
async function generateStoryWithGroq(prompt) {
  try {
    if (!GROQ_API_KEY) {
      throw new Error('Groq API key not configured');
    }

    const payload = {
      model: 'llama-3.1-8b-instant',
      messages: [
        {
          role: 'user',
          content: `${prompt}

IMPORTANT: Return ONLY valid JSON (no markdown, no code blocks) with this exact structure:
{
  "parts": ["Part 1 text (max 200 chars)", "Part 2 text (max 200 chars)", "Part 3 text (max 200 chars)"],
  "title": "Story Title"
}

Make the story engaging, safe for all audiences, and divide it into exactly 3 logical parts.`
        }
      ],
      temperature: 0.7,
      max_tokens: 500
    };

    const response = await axios.post(GROQ_API_URL, payload, {
      headers: {
        'Authorization': `Bearer ${GROQ_API_KEY}`,
        'Content-Type': 'application/json'
      }
    });

    const content = response.data.choices[0].message.content;
    const parsed = JSON.parse(content);
    
    if (!parsed.parts || !Array.isArray(parsed.parts) || parsed.parts.length !== 3) {
      throw new Error('Invalid response format from Groq');
    }

    return parsed;
  } catch (err) {
    if (err.response?.data) {
      console.error('❌ Groq API Error Response:', JSON.stringify(err.response.data));
    }
    console.error('❌ Groq API Error:', err.message);
    throw err;
  }
}

async function fetchPageContent(url) {
    try {
        const { data } = await axios.get(url, {
            headers: { 'User-Agent': 'Mozilla/5.0' },
            timeout: 15000
        });
        const $ = cheerio.load(data);
        $('script, style, nav, footer, aside').remove();
        let text = $('article').text() || $('main').text() || $('body').text();
        text = text.replace(/\s+/g, ' ').trim().substring(0, 4000);
        return text.length > 150 ? text : null;
    } catch (err) {
        console.error('❌ Error fetching page:', err.message);
        return null;
    }
}

function generateStoryFromContent(content) {
    const sentences = content.match(/[^.!?]+[.!?]+/g) || [];
    if (sentences.length < 3) return null;
    const cleanSentences = sentences.map(s => s.trim()).filter(s => s.length > 10);
    
    const partsCount = 3;
    const chunkSize = Math.ceil(cleanSentences.length / partsCount);
    const parts = [];
    for (let i = 0; i < partsCount; i++) {
        parts.push(cleanSentences.slice(i * chunkSize, (i + 1) * chunkSize).join(' ').substring(0, 250));
    }
    return parts;
}

// Fixed generateStoryFrames to include 'dir' for correct pathing
async function generateStoryFrames(dir, parts) {
    try {
        const storyDir = path.join(process.cwd(), 'stories', dir);
        const frameDir = path.join(storyDir, 'frames');
        if (!fs.existsSync(frameDir)) fs.mkdirSync(frameDir, { recursive: true });

        const frameUrls = [];

        for (let i = 0; i < parts.length; i++) {
            const text = parts[i];
            const frameNumber = i + 1;
            const wrappedText = wrapText(text, 35);
            
            const colors = [
                { bg: '#667eea', accent: '#764ba2' },
                { bg: '#f093fb', accent: '#f5576c' },
                { bg: '#4facfe', accent: '#00f2fe' }
            ];
            const color = colors[i % colors.length];

            const svgImage = `
                <svg width="1280" height="720" xmlns="http://www.w3.org/2000/svg">
                    <defs>
                        <linearGradient id="grad${i}" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" style="stop-color:${color.bg};stop-opacity:1" />
                            <stop offset="100%" style="stop-color:${color.accent};stop-opacity:1" />
                        </linearGradient>
                    </defs>
                    <rect width="1280" height="720" fill="url(#grad${i})"/>
                    <text x="640" y="120" font-size="60" font-weight="bold" fill="white" text-anchor="middle" font-family="Arial">Part ${frameNumber}</text>
                    ${wrappedText.split('\n').map((line, idx) => 
                        `<text x="640" y="${250 + idx * 80}" font-size="40" fill="white" text-anchor="middle" font-family="Arial">${escapeXml(line)}</text>`
                    ).join('')}
                </svg>`;

            const fileName = `frame-${frameNumber}.png`;
            const filePath = path.join(frameDir, fileName);
            
            await sharp(Buffer.from(svgImage)).png().toFile(filePath);
            
            // ✅ Return FULL URL so frontend can find it
            frameUrls.push(`${BASE_URL}/stories/${dir}/frames/${fileName}`);
        }
        return frameUrls;
    } catch (err) {
        console.error('❌ Frame Gen Error:', err);
        throw err;
    }
}

function wrapText(text, maxChars) {
    const words = text.split(' ');
    const lines = [];
    let currentLine = '';
    words.forEach(word => {
        if ((currentLine + word).length > maxChars) {
            lines.push(currentLine.trim());
            currentLine = word;
        } else {
            currentLine += (currentLine ? ' ' : '') + word;
        }
    });
    lines.push(currentLine.trim());
    return lines.slice(0, 5).join('\n');
}

function escapeXml(str) {
    return str.replace(/[<>&'"]/g, c => ({'<':'&lt;','>':'&gt;','&':'&amp;',"'":'&apos;','"':'&quot;'}[c]));
}

app.post('/create-video', async (req, res) => {
    try {
        const { url, prompt } = req.query;
        
        if (!url && !prompt) {
            return res.status(400).json({ error: 'Either URL or prompt is required' });
        }

        const dir = uniqid();
        const storyDir = path.join(process.cwd(), 'stories', dir);
        fs.mkdirSync(storyDir, { recursive: true });

        let story = null;
        let title = "Generated Story";

        // Method 1: If prompt provided, use Groq directly
        if (prompt) {
            console.log(`📝 Generating story from prompt: ${prompt}`);
            try {
                story = await generateStoryWithGroq(prompt);
                title = story.title || "Generated Story";
            } catch (err) {
                console.error('❌ Groq generation failed:', err.message);
                return res.status(500).json({ error: 'Failed to generate story from prompt' });
            }
        } 
        // Method 2: If URL provided, fetch content then use Groq
        else if (url) {
            console.log(`🔍 Fetching content from: ${url}`);
            try {
                new URL(url);
            } catch (e) {
                return res.status(400).json({ error: 'Invalid URL provided' });
            }

            const content = await fetchPageContent(url);
            if (!content) {
                return res.status(400).json({ error: 'Could not extract content from URL' });
            }

            console.log(`✅ Content fetched (${content.length} chars)`);
            
            // Use Groq to create story from extracted content
            const groqPrompt = `Create a compelling 3-part story based on this content:\n\n${content}\n\nMake it engaging and suitable for all audiences.`;
            try {
                story = await generateStoryWithGroq(groqPrompt);
                title = story.title || "Generated Story";
            } catch (err) {
                console.error('❌ Groq story generation failed:', err.message);
                // Fallback to basic text splitting
                const parts = generateStoryFromContent(content);
                if (parts) {
                    story = { parts, title: "Generated Story" };
                } else {
                    return res.status(500).json({ error: 'Failed to generate story' });
                }
            }
        }

        if (!story || !story.parts) {
            return res.status(500).json({ error: 'Failed to generate story' });
        }

        // Save story parts as text files
        const savedFiles = [];
        for (let i = 0; i < story.parts.length; i++) {
            const idx = i + 1;
            const text = story.parts[i].trim();
            const textPath = path.join(storyDir, `story-part${idx}.txt`);
            await writeFile(textPath, text, 'utf8');
            savedFiles.push(`story-part${idx}.txt`);
            console.log(`✅ Saved: story-part${idx}.txt`);
        }

        // Save video info
        const videoInfoPath = path.join(storyDir, 'video-info.json');
        await writeFile(videoInfoPath, JSON.stringify({ 
            parts: story.parts, 
            files: savedFiles,
            timestamp: new Date().toISOString(),
            source: url || prompt,
            title
        }, null, 2), 'utf8');

        // Generate animated frames
        console.log(`🎬 Generating animated frames...`);
        const frameUrls = await generateStoryFrames(dir, story.parts);

        console.log(`✅ Story created successfully: ${dir}`);
        res.json({
            success: true,
            dir,
            parts: story.parts,
            frames: frameUrls,
            title,
            files: savedFiles,
            hasFrames: frameUrls.length > 0
        });

    } catch (err) {
        console.error('❌ Error in /create-video:', err);
        res.status(500).json({ error: err.message || 'Failed to create video' });
    }
});

// New endpoint for direct prompt-based story generation
app.post('/generate-story', async (req, res) => {
    try {
        const { prompt } = req.body;
        
        if (!prompt) {
            return res.status(400).json({ error: 'Prompt is required' });
        }

        console.log(`📝 Generating story from prompt...`);
        const story = await generateStoryWithGroq(prompt);
        
        res.json({
            success: true,
            title: story.title,
            parts: story.parts
        });

    } catch (err) {
        console.error('❌ Error:', err.message);
        res.status(500).json({ error: err.message || 'Failed to generate story' });
    }
});

app.get('/test', (req, res) => {
    res.json({ status: 'ok', groqConfigured: !!GROQ_API_KEY });
});

app.listen(PORT, () => {
    console.log(`🚀 Server on ${BASE_URL}`);
    console.log(`✅ Groq API Key: ${GROQ_API_KEY ? 'Configured' : 'NOT CONFIGURED'}`);
    console.log(`\n📝 Available endpoints:`);
    console.log(`  POST /create-video?url=<URL>        - Generate video from URL`);
    console.log(`  POST /create-video?prompt=<PROMPT>  - Generate video from prompt`);
    console.log(`  POST /generate-story                - Generate story (send JSON with "prompt")`);
    console.log(`  GET /test                           - Test endpoint\n`);
});