# UZCASA — yangi animatsion sayt

## Papkada nima bor
- `index.html` — butun sayt (logo, intro animatsiya, 3D uy, "tayyor xona" vizualizatori, kontakt formasi)
- `uzcasa-images/` — logo fayllari (`logo.png`, `logo-mark.png`, `favicon.png`)
- `api/visualize.js` — AI: mijoz rasmidan "tayyor xona" dizaynlarini yaratadi
- `api/quote.js` — so'rovni mijoz rasmi va tanlangan dizayn bilan pochtangizga yuboradi
- `vercel.json`, `package.json` — Vercel sozlamalari

## 1. Rasmlar
Barcha rasmlar `uzcasa-images/` ichida tayyor (ish rasmlari, ishchilar formasi, logo).
Yangi ish rasmi qo'shmoqchi bo'lsangiz, shu papkaga qo'shing va `index.html` dagi "Our work" bo'limiga yana bitta `<button class="ph">` qo'shing.

## 2. AI "tayyor xona" dizaynlarini yoqish
Sayt quyidagi tartibda birinchi topilgan kalitni ishlatadi:
1. `OPENAI_API_KEY` — OpenAI GPT Image (vidIQ'da sinab ko'rgan GPT Image modelining o'zi). TAVSIYA.
2. `GEMINI_API_KEY` — Google Gemini.
3. `CF_ACCOUNT_ID` + `CF_API_TOKEN` — Cloudflare (bepul, sifati pastroq; 2a bo'limi).

### 2.0 OpenAI GPT Image (tavsiya)
1. https://platform.openai.com → hisob oching → Billing → balans qo'shing (masalan $10).
2. Settings → Limits → oylik byudjet chegarasini qo'ying (masalan $20), xarajat oshib ketmasligi uchun.
3. API keys → "Create new secret key" → nusxalang (chatga yozmang!).
4. Vercel → Settings → Environment Variables: `OPENAI_API_KEY` = kalit → Save → Redeploy.
Ixtiyoriy sozlamalar:
- `OPENAI_IMAGE_QUALITY` = `low` / `medium` / `high` (standart `medium`; `low` arzonroq).
- `OPENAI_IMAGE_MODEL` = model nomi (standart `gpt-image-2`; OpenAI yangi model chiqarsa shu yerda almashtiring).

### Har bir mijozga 3 ta bepul demo
- Bitta "Show my finished room" bosish = 1 demo (u 3 tagacha dizayn chizadi).
- Mijoz 3 ta demodan keyin "Send my photo for free designs" ga o'tadi: rasmi so'rov bilan sizga keladi.
- Hisob qurilma bo'yicha va tarmoq (IP) bo'yicha 30 kun saqlanadi. Bitta uydagi bir necha telefon uchun
  tarmoq limiti 6 ta demo.
- Hisoblagich to'g'ri ishlashi uchun BEPUL Redis ulang: Vercel → Storage (yoki Marketplace) →
  "Upstash for Redis" → Create → loyihaga Connect → Redeploy. Kalitlar o'zi qo'shiladi.
  Redis ulanmasa ham ishlaydi, lekin hisob server qayta ishga tushganda nolga tushadi.
- Sozlash: `DEMO_LIMIT` (standart 3), `DEMO_LIMIT_PER_NETWORK` (standart 6).
Eng ko'p xarajat: 1 mijoz × 3 demo × 3 dizayn = 9 ta rasm.

### 2.1 Google Gemini
Mijoz uchun bepul; xarajatni UZCASA to'laydi (Gemini rasm modeli, taxminan 4 sent bir rasm, bir bosishda 3 ta rasm).
Kalit qo'shilmaguncha tugma "Send my photo for free designs" bo'lib turadi: mijoz rasmi formaga biriktiriladi
va dizaynni siz qo'lda tayyorlab yuborasiz. Kalit qo'shilgach sayt buni o'zi sezadi va AI ishlay boshlaydi.
1. https://aistudio.google.com/apikey — Gemini API kalit oling (billing yoqilgan bo'lsin).
2. Vercel → Project → Settings → Environment Variables: `GEMINI_API_KEY` = kalit.
3. Redeploy.
Har bir "Show my finished room" bosilganda 3 ta dizayn yaratiladi (~3 × 4 sent ≈ 12 sent).
Bitta tashrifchi soatiga 15 tagacha dizayn qila oladi.

### 2a. BEPUL variant: Cloudflare Workers AI (Gemini kaliti bo'lmasa)
Cloudflare har kuni 10 000 "neuron" bepul beradi. Bitta dizayn ~1 400 neuron, ya'ni kuniga ~7 ta dizayn
(taxminan 2 ta mijoz, har biriga 3 ta variant). Sifati Gemini'dan pastroq, lekin pulsiz.
1. https://dash.cloudflare.com — bepul ro'yxatdan o'ting (karta shart emas).
2. Chap menyu: AI → Workers AI → "Use REST API" → Account ID ni nusxalang.
3. Shu yerda "Create a Workers AI API Token" → tokenni nusxalang.
4. Vercel → Settings → Environment Variables:
   - `CF_ACCOUNT_ID` = Account ID
   - `CF_API_TOKEN` = token
5. Redeploy. Sayt buni o'zi sezadi va AI tugmasi ishlay boshlaydi.
Ikkalasi ham qo'shilsa, sayt Gemini'ni ishlatadi (sifatliroq). Bepul limit tugasa yoki xato bo'lsa,
mijozga "rasmni yuboring, dizaynni biz tayyorlaymiz" yo'li avtomatik chiqadi.

## 3. So'rovlarni pochtaga ulash (rasmlar bilan)
1. https://resend.com da `uzcasa8@gmail.com` bilan ro'yxatdan o'ting (bepul: oyiga 3000 xat).
2. API Keys → Create → kalitni nusxalang.
3. Vercel Environment Variables: `RESEND_API_KEY` = kalit.
4. Redeploy. Endi har bir so'rov mijozning rasmi va tanlagan dizayni bilan pochtangizga keladi,
   "Reply" bossangiz to'g'ridan-to'g'ri mijozga javob ketadi.
(Keyinchalik o'z domeningizni Resend'da tasdiqlasangiz, `QUOTE_FROM_EMAIL` ni o'zgartirasiz.)

## 4. Mijoz rasm va videolarini qabul qilish (Vercel Blob)
1. Vercel → loyihangiz → Storage → Create → Blob → loyihaga ulang (Connect).
   Bu `BLOB_READ_WRITE_TOKEN` ni avtomatik qo'shadi.
2. Redeploy.
Mijoz formada 10 tagacha rasm/video (har bir video 200 MB gacha) yuklaydi; xatda ularning havolalari keladi
(rasmlar xatning o'zida ko'rinadi). Fayllar tasodifiy nom bilan saqlanadi, havolasi bor odamgina ochadi.
Bepul tarifda 1 GB joy bor; eski fayllarni Vercel → Storage → Blob bo'limidan o'chirib turing.
Blob ulanmaguncha mijozga "fayllar yuklanmadi, iltimos SMS qiling" degan xabar chiqadi, so'rov baribir keladi.

## 5. Vercel'ga joylash
GitHub'da yangi repo → shu papkadagi hamma fayllarni yuklang → Vercel'da "Import Project".
Hozirgi `uzcasa.vercel.app` domenini eski loyihadan olib, yangisiga ulang.

## Kalitlarsiz nima ishlaydi
3D uy, namuna xona, tezkor rang sinovi — kalitsiz ham ishlaydi.
AI kaliti bo'lmasa, mijozga "rasmingizni yuboring, dizaynni biz tayyorlaymiz" deb chiqadi.
Pochta kaliti bo'lmasa, forma telefon, email va "Copy message" tugmasini ko'rsatadi.
