import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const GROQ_API_KEY = process.env.GROQ_API_KEY;
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

async function testGroqAPI() {
  try {
    console.log('🧪 Testing Groq API...');
    console.log('API Key:', GROQ_API_KEY ? 'Present' : 'Missing');
    console.log('API URL:', GROQ_API_URL);

    // Try different models
    const models = ['llama-3.1-8b-instant', 'llama-3.2-90b-vision-preview', 'gemma-2-9b-it'];
    
    for (const model of models) {
      console.log(`\n📤 Trying model: ${model}...`);
      
      const payload = {
        model: model,
        messages: [
          {
            role: 'user',
            content: 'Create a simple 3-part story about a rabbit. Return ONLY valid JSON with structure: {"parts": ["part1", "part2", "part3"], "title": "Title"}'
          }
        ],
        temperature: 0.7,
        max_tokens: 500
      };

      try {
        const response = await axios.post(GROQ_API_URL, payload, {
          headers: {
            'Authorization': `Bearer ${GROQ_API_KEY}`,
            'Content-Type': 'application/json'
          }
        });

        console.log(`✅ ${model} works!`);
        console.log('Response:', JSON.stringify(response.data.choices[0].message.content));
        return;
      } catch (modelErr) {
        if (modelErr.response?.data?.error?.message) {
          console.log(`❌ ${model}: ${modelErr.response.data.error.message}`);
        } else {
          console.log(`❌ ${model}: ${modelErr.message}`);
        }
      }
    }

  } catch (err) {
    console.error('\n❌ Error!');
    if (err.response?.status) {
      console.error('Status:', err.response.status);
    }
    if (err.response?.data) {
      console.error('Response Data:', JSON.stringify(err.response.data, null, 2));
    }
    if (err.message) {
      console.error('Message:', err.message);
    }
  }
}

testGroqAPI();
