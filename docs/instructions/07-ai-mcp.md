# 07 — AI assistentlar: MCP serverni kataloglarga qo'shish

**Kerak:** `https://sofo.tv` ishlaydi, haqiqiy ma'lumot bor. **Vaqt:** 30 daqiqa.

Sofo'ning MCP serveri: `https://sofo.tv/api/mcp` (public, read-only, kalit kerak emas). Asboblar: `search_titles`, `where_to_watch`, `new_and_leaving` (TR va US). Har javobda legal havola, `checked_at`, tasdiqlangan tillar. LLM xarajati bizda yo'q — modelni foydalanuvchining assistenti ishlatadi.
Sayt tavsifi AI uchun: `https://sofo.tv/llms.txt`.

## 1. Ishlashini tekshirish

Claude Desktop yoki boshqa MCP mijozida "Add custom connector" → URL `https://sofo.tv/api/mcp` → "Where can I watch Arcane with Turkish dub?" deb so'rang. Javobda servis, til va tekshirilgan sana bo'lishi kerak.

## 2. Kataloglar (bepul)

| Katalog | Qayerda | Izoh |
| --- | --- | --- |
| Official MCP Registry | github.com/modelcontextprotocol/registry | `server.json` + domen tasdig'i (DNS yoki `/.well-known`) — kerak bo'lsa Claude fayl tayyorlaydi |
| Smithery | smithery.ai | "Add server" → remote URL |
| Glama | glama.ai/mcp/servers | GitHub orqali qo'shish |
| mcp.so | mcp.so | forma orqali |

Tavsif uchun matn (EN): "Sofo — legal where-to-watch guide with confirmed audio and subtitle languages (Türkiye and the US). Tools: search_titles, where_to_watch, new_and_leaving. Every answer cites legal services only and the date it was checked."

## 3. Keyinroq

- ChatGPT Apps katalogi, Claude konnektorlar katalogi — kompaniya/brend tasdig'i kerak; trafik paydo bo'lgach.
- Statistika: `/admin` → "AI assistant calls (MCP) · 30 days" (kanal × asbob × davlat; so'rov matni saqlanmaydi).
