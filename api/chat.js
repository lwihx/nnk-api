export default async function handler(req, res) {
  // 设置 CORS 头
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // 处理预检请求
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  // 只允许 POST 请求
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const ZHIPU_API_KEY = 'd0acdfc8c85b47ffa3d76c81dd4fba19.mDr1jyDRZwpAMyml';

  try {
    const { messages, model = 'glm-4.7-flash', temperature = 1.0, max_tokens = 4096 } = req.body;

    const response = await fetch('https://open.bigmodel.cn/api/paas/v4/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${ZHIPU_API_KEY}`
      },
      body: JSON.stringify({
        model,
        messages,
        temperature,
        max_tokens,
        top_p: 0.95
      })
    });

    const data = await response.json();

    // 处理 glm-4.7-flash 的返回格式
    if (data.choices && data.choices[0] && data.choices[0].message) {
      const msg = data.choices[0].message;
      if ((!msg.content || msg.content === '') && msg.reasoning_content) {
        msg.content = msg.reasoning_content;
      }
    }

    return res.status(response.status).json(data);

  } catch (err) {
    console.error('API 调用失败:', err);
    return res.status(500).json({ error: err.message });
  }
}