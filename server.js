import 'dotenv/config';
import express from 'express';
import { GoogleGenAI } from '@google/genai';

const app = express();
const port = process.env.PORT || 3000;

const hasKey = Boolean(
  process.env.GEMINI_API_KEY &&
  !process.env.GEMINI_API_KEY.includes('put_your') &&
  !process.env.GEMINI_API_KEY.includes('xxxx')
);

const ai = hasKey ? new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }) : null;
const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

app.use(express.json({ limit: '20mb' }));
app.use(express.static('.'));

function offlineReply(message = '') {
  const q = String(message).toLowerCase();
  if (q.includes('مرحبا') || q.includes('اهلا') || q.includes('السلام')) {
    return 'أهلًا بك. أنا PulseSphere AI أعمل الآن في وضع التجربة. الواجهة والصوت والكاميرا جاهزة، وعند تفعيل Gemini سأجيب بذكاء حقيقي.';
  }
  if (q.includes('كاميرا') || q.includes('ترى') || q.includes('صورة')) {
    return 'الكاميرا تعمل، لكن تحليل الصورة الحقيقي يحتاج إلى مفتاح Gemini صالح. حاليًا أستطيع تجهيز الصورة للإرسال.';
  }
  if (q.includes('اسمك')) {
    return 'اسمي PulseSphere AI، كرة ذكية ثلاثية الأبعاد داخل مشروع PulseSphere.';
  }
  return `استلمت رسالتك: «${message}». هذه إجابة تجريبية، وعند تفعيل Gemini سأجيب بذكاء حقيقي.`;
}

function imageDataFromDataUrl(dataUrl) {
  if (!dataUrl || typeof dataUrl !== 'string') return null;
  const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!match) return null;
  return { mimeType: match[1], data: match[2] };
}

function getLanguageInstruction(lang) {
  if (lang === 'fr') return 'Réponds en français.';
  if (lang === 'en') return 'Answer in English.';
  return 'أجب بالعربية الواضحة.';
}

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    provider: 'gemini',
    mode: hasKey ? 'api-ready' : 'demo',
    model
  });
});

app.post('/api/chat', async (req, res) => {
  try {
    const { message, image, lang = 'ar' } = req.body || {};

    if (!message && !image) {
      return res.status(400).json({ error: 'اكتب رسالة أو شغل الكاميرا.' });
    }

    if (!hasKey || !ai) {
      return res.json({ reply: offlineReply(message || 'ماذا ترى؟'), mode: 'demo' });
    }

    const languageInstruction = getLanguageInstruction(lang);
    const hasImage = Boolean(imageDataFromDataUrl(image));

    const prompt = `
أنت PulseSphere AI، مساعد ذكي وودود يعيش داخل كرة ثلاثية الأبعاد في تطبيق PulseSphere.
${languageInstruction}

قواعد مهمة:
- أجب على سؤال المستخدم مباشرة، ولا تكرر أنك تحتاج إلى صورة إذا كانت الصورة مرفقة بالفعل.
- إذا وُجدت صورة، استخدمها مع النص معًا. إذا سأل المستخدم عن "هذا" أو "الدواء" أو "ما هذا" فالمقصود هو آخر صورة مرفقة.
- إذا كانت الصورة لدواء أو منتج، اقرأ الاسم الظاهر على العبوة واذكر استخدامًا عامًا محتملًا فقط، وقل إن ذلك ليس نصيحة طبية ويجب سؤال صيدلي/طبيب وقراءة النشرة.
- لا تخمّن هوية الأشخاص في الصور.
- كن مختصرًا وواضحًا وعمليًا.
- لا تقل إنك ChatGPT؛ قل إنك PulseSphere AI.

حالة الصورة: ${hasImage ? 'الصورة مرفقة مع هذا الطلب.' : 'لا توجد صورة مرفقة مع هذا الطلب.'}

رسالة المستخدم:
${message || 'ماذا ترى في هذه الصورة؟'}
`.trim();

    const parts = [{ text: prompt }];
    const imageData = imageDataFromDataUrl(image);
    if (imageData) {
      parts.push({ inlineData: { mimeType: imageData.mimeType, data: imageData.data } });
    }

    const response = await ai.models.generateContent({
      model,
      contents: [{ role: 'user', parts }]
    });

    res.json({
      reply: response.text || 'لم أستطع تكوين رد الآن.',
      mode: 'api',
      provider: 'gemini',
      model,
      usedImage: Boolean(imageData)
    });
  } catch (err) {
    console.error('PulseSphere Gemini API error:', err);
    res.status(500).json({ error: 'حدث خطأ في الخادم: ' + (err.message || err) });
  }
});

app.listen(port, () => {
  console.log(`PulseSphere AI v0.4 Gemini running: http://localhost:${port}/sphere.html`);
  console.log('Provider: Gemini');
  console.log(`Mode: ${hasKey ? 'API ready' : 'DEMO - add GEMINI_API_KEY in .env'}`);
  console.log(`Model: ${model}`);
});
