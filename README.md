# PulseSphere AI 3D v0.4

نسخة مطورة من PulseSphere AI تحتوي على:

- كرة 3D أكثر حيوية.
- عينان تتبعان حركة الفأرة/الإصبع.
- تعابير: استماع، تفكير، كلام، رؤية، فرح.
- كاميرا وميكروفون وصوت.
- وضع Demo يعمل حتى بدون رصيد OpenAI.
- Backend جاهز لـ OpenAI عند توفر المفتاح والرصيد.
- اختيار اللغة: عربي / فرنسي / إنجليزي.

## التشغيل

```bash
npm install
copy .env.example .env
npm run dev
```

ثم افتح:

```text
http://localhost:3000/sphere.html
```

## تفعيل الذكاء الحقيقي

ضع المفتاح الحقيقي في `.env`:

```env
OPENAI_API_KEY=sk-proj-ضع_المفتاح_هنا
OPENAI_MODEL=gpt-4.1-mini
PORT=3000
```

إذا لم يوجد رصيد في OpenAI سيبقى التطبيق يعمل في وضع Demo.
