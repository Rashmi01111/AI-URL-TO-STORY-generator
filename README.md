
🤖 AI Story Generator

An AI-powered story generator that creates engaging and creative stories based on user input using an external AI API.

🔗 API Integration

This project uses an AI text generation API to generate stories.

API URL:

https://api.openai.com/v1/chat/completions
📥 Request Format
{
  "model": "gpt-4o-mini",
  "messages": [
    {
      "role": "system",
      "content": "You are a creative story writer."
    },
    {
      "role": "user",
      "content": "Write a short story about a lost robot finding its way home."
    }
  ],
  "temperature": 0.8
}
✍️ Prompt Design

The quality of generated stories depends on the prompt. Here’s how prompts are structured:

🔹 Basic Prompt
Write a story about [topic].
🔹 Advanced Prompt
Write a [genre] story about [topic] in [tone] tone with a [type of ending].
🔹 Example Prompts
"Write a horror story about a haunted village."
"Write a romantic story set in college with a happy ending."
"Write a sci-fi story about time travel with a twist ending."
⚙️ Features
🧠 AI-generated creative stories
🎭 Genre-based customization (horror, romance, sci-fi, etc.)
🎯 Custom prompts support
⚡ Fast API response
🌐 Easy integration with frontend
🔐 Authentication

Add your API key in headers:

Authorization: Bearer YOUR_API_KEY
Content-Type: application/json
💻 Example (Node.js)
const axios = require("axios");

async function generateStory(prompt) {
  const response = await axios.post(
    "https://api.openai.com/v1/chat/completions",
    {
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: "You are a creative story writer." },
        { role: "user", content: prompt }
      ],
      temperature: 0.8
    },
    {
      headers: {
        Authorization: `Bearer YOUR_API_KEY`,
        "Content-Type": "application/json"
      }
    }
  );

  console.log(response.data.choices[0].message.content);
}

generateStory("Write a fantasy story about a dragon and a lost kingdom.");
🚀 Future Improvements
Voice-based story input 🎙️
Multi-language support 🌍
Story saving & sharing 📚
AI image generation for stories 🖼️
