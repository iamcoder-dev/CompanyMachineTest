require('dotenv').config();
const { OpenAI } = require("openai");
const fetch = require("node-fetch");
const FormData = require("form-data");

// Initialize APIs with enhanced configuration
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY,
  timeout: 30000
});

const ELEVENLABS_API_KEY = process.env.ELEVENLABS_API_KEY;
const BING_API_KEY = process.env.BING_API_KEY;
const RUNWAY_API_KEY = process.env.RUNWAY_API_KEY;

// Enhanced error handling
class APIError extends Error {
  constructor(service, message) {
    super(`${service} Error: ${message}`);
    this.name = "APIError";
    this.service = service;
  }
}

// AI Services with streaming support
async function* streamChatAI(prompt) {
  try {
    const stream = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      stream: true,
      max_tokens: 1000
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content || '';
      yield content;
    }
  } catch (error) {
    throw new APIError("OpenAI Chat", error.message);
  }
}

async function callChatAI(prompt) {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 1000
    });
    return response.choices[0].message.content;
  } catch (error) {
    throw new APIError("OpenAI Chat", error.message);
  }
}

async function callImageAI(prompt) {
  try {
    const response = await openai.images.generate({
      model: "dall-e-3",
      prompt: prompt,
      size: "1024x1024",
      quality: "standard",
      n: 1
    });
    return response.data[0].url;
  } catch (error) {
    throw new APIError("OpenAI Image", error.message);
  }
}

async function callVideoAI(prompt) {
  try {
    // Placeholder implementation - replace with actual RunwayML API call
    const response = await fetch('https://api.runwayml.com/v1/video/generate', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${RUNWAY_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        prompt: prompt,
        seed: Math.floor(Math.random() * 1000000)
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'RunwayML API error');
    }

    const data = await response.json();
    return data.video_url || "https://example.com/placeholder-video.mp4";
  } catch (error) {
    console.error("Video generation error:", error);
    throw new APIError("RunwayML Video", error.message);
  }
}

async function callVoiceAI(text, voice = "alloy") {
  try {
    const response = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${voice}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "xi-api-key": ELEVENLABS_API_KEY
        },
        body: JSON.stringify({
          text: text,
          voice_settings: {
            stability: 0.5,
            similarity_boost: 0.5
          }
        })
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || "ElevenLabs API error");
    }

    const buffer = await response.arrayBuffer();
    return Buffer.from(buffer);
  } catch (error) {
    throw new APIError("ElevenLabs Voice", error.message);
  }
}

async function analyzeDocument(fileBuffer) {
  try {
    const textContent = fileBuffer.toString('utf-8').substring(0, 10000);
    
    const response = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [{
        role: "user",
        content: `Analyze this document:\n${textContent}`
      }],
      max_tokens: 1000
    });
    
    return response.choices[0].message.content;
  } catch (error) {
    throw new APIError("Document Analysis", error.message);
  }
}

async function callCodeAI(prompt) {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [{
        role: "user",
        content: prompt,
      }],
      max_tokens: 1000
    });
    return response.choices[0].message.content;
  } catch (error) {
    throw new APIError("Code Generation", error.message);
  }
}

async function searchAPI(query) {
  try {
    const response = await fetch(
      `https://api.bing.microsoft.com/v7.0/search?q=${encodeURIComponent(query)}&count=5`,
      {
        headers: { 
          "Ocp-Apim-Subscription-Key": BING_API_KEY,
          "User-Agent": "AI-Toolkit/1.0"
        },
        timeout: 10000
      }
    );

    if (!response.ok) throw new Error("Bing API error");
    
    const data = await response.json();
    return data.webPages?.value.map(item => ({
      url: item.url,
      title: item.name,
      snippet: item.snippet
    })) || [];
  } catch (error) {
    throw new APIError("Bing Search", error.message);
  }
}

module.exports = {
  streamChatAI,
  callChatAI,
  callImageAI,
  callVideoAI,
  callVoiceAI,
  analyzeDocument,
  callCodeAI,
  searchAPI
};