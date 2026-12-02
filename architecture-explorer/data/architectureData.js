window.FINANCE_AI_DATA = {
  zones: [
    { id: 'z_clients', label: '1. Clients & Triggers', x: 20, y: 30, w: 240, h: 675 },
    { id: 'z_gateway', label: '2. Edge Gateway (Hono)', x: 290, y: 30, w: 240, h: 675 },
    { id: 'z_bots', label: '3. Bot & UI Handlers', x: 555, y: 30, w: 240, h: 675 },
    { id: 'z_services', label: '4. AI & Domain Services', x: 820, y: 30, w: 255, h: 675 },
    { id: 'z_storage', label: '5. Persistence & Tooling', x: 1100, y: 30, w: 260, h: 675 }
  ],

  nodes: [
    {
      id: 'telegram_user',
      zone: 'z_clients',
      x: 40, y: 75, w: 200, h: 86,
      tag: 'CLIENT • CHAT',
      title: '💬 Telegram User / Group',
      sub: 'Text, Voice, Photo, PDF',
      layer: 'Client Layer',
      path: 'External Telegram App',
      whatEn: 'Users send Roman Urdu or English text, voice notes, receipt photos, PDF bank statements, or slash commands (/summary, /kameti) inside Private DM or Group chats.',
      whatUr: 'User Telegram chat mein text, voice note, bill ki photo, ya PDF statement bhejta hai. Bot ko sab se pehle yahin se input milta hai.',
      why: 'Telegram removes the need to build a custom mobile chat UI from scratch and gives native voice recording, inline buttons, and document uploads.',
      symbols: ['Webhook Update', 'CallbackQuery', 'InlineKeyboardMarkup'],
      links: ['gateway', 'personal_bot', 'group_bot']
    },
    {
      id: 'android_app',
      zone: 'z_clients',
      x: 40, y: 245, w: 200, h: 86,
      tag: 'MOBILE • EXPO',
      title: '📱 Android Sync App',
      sub: 'mobile/App.tsx + Java',
      layer: 'Mobile Companion',
      path: 'mobile/',
      whatEn: 'Expo React Native app with native Android BroadcastReceiver (SmsReceiver.java) and NotificationListenerService that captures bank SMS/wallet alerts and POSTs them to the Worker.',
      whatUr: 'Yeh Android app aap ke phone par aane wale bank SMS aur JazzCash/EasyPaisa notifications khud parh kar backend webhook ko bhejti hai.',
      why: 'Automates expense logging with zero manual typing whenever a bank alert arrives on your phone.',
      symbols: ['SmsReceiver.java', 'NotificationListener.java', 'WebhookService', 'StorageService'],
      links: ['api_routes']
    },
    {
      id: 'web_clients',
      zone: 'z_clients',
      x: 40, y: 415, w: 200, h: 86,
      tag: 'SPA • REACT 18',
      title: '🌐 Mini App & Browser',
      sub: 'frontend/src/App.tsx',
      layer: 'Frontend Layer',
      path: 'frontend/',
      whatEn: 'React 18 + Vite Telegram Mini App (TWA) and web browsers. Initializes window.Telegram.WebApp, fetches /api/stats, shows tabs (Overview, Accounts, Ledger), and exports sanitized CSV.',
      whatUr: 'Telegram ke andar khulne wali React Mini App aur browser user interface jo monthly stats, accounts aur CSV export dikhata hai.',
      why: 'Gives a visual charts-and-tabs overview when chat messages are not enough for reviewing monthly finances.',
      symbols: ['App()', 'sanitizeCsvCell', 'Telegram.WebApp.expand()'],
      links: ['gateway', 'api_routes']
    },
    {
      id: 'cron_trigger',
      zone: 'z_clients',
      x: 40, y: 585, w: 200, h: 86,
      tag: 'CRON • SCHEDULED',
      title: '⏰ Cloudflare Cron',
      sub: 'src/services/scheduler.ts',
      layer: 'Background Trigger',
      path: 'src/services/scheduler.ts',
      whatEn: 'Cloudflare Workers scheduled(event, env, ctx) trigger that wakes up automatically to build the morning liquid-balance digest, upcoming bills, reminders, and budget alerts.',
      whatUr: 'Subah 8 baje (ya scheduled waqt par) khud-ba-khud chalne wala background alarm jo aap ko Telegram par daily balance aur budget warnings bhejta hai.',
      why: 'Proactive notifications keep users aware of daily spending velocity without needing to open the bot first.',
      symbols: ['ScheduledTaskHandler.handleScheduled', 'scheduled()'],
      links: ['gateway', 'domain_services', 'db_layer']
    },
    {
      id: 'gateway',
      zone: 'z_gateway',
      x: 315, y: 185, w: 190, h: 110,
      tag: 'ENTRY • HONO',
      title: '⚡ Worker Gateway',
      sub: 'src/index.ts',
      layer: 'Edge Entrypoint',
      path: 'src/index.ts',
      whatEn: 'Main Cloudflare Worker entrypoint powered by Hono. Mounts /api, handles Telegram personal & group webhooks, protects GET / with SHA-256 timing-safe passcode + cookies, and exports fetch & scheduled.',
      whatUr: 'Poore backend ka main darwaza (Entrypoint). Har HTTP request, Telegram webhook aur login passcode sab se pehle yahin aata hai.',
      why: 'Centralizes routing, error handling, and authentication on Cloudflare edge servers for fast global response.',
      symbols: ['app (Hono)', 'isPasscodeValid', 'export default { fetch, scheduled }'],
      links: ['personal_bot', 'group_bot', 'api_routes', 'ui_ssr', 'domain_services']
    },
    {
      id: 'api_routes',
      zone: 'z_gateway',
      x: 315, y: 415, w: 190, h: 100,
      tag: 'REST • WEBHOOKS',
      title: '🔌 REST & Webhooks',
      sub: 'src/routes/apiRoutes.ts',
      layer: 'API Layer',
      path: 'src/routes/apiRoutes.ts',
      whatEn: 'Modular Hono router handling /api/health, /api/sms/webhook, /api/email/webhook, /api/stats, /api/accounts, /api/persons, /api/transactions, /api/export/pdf, /api/backup, and /api/telegram/setup-webhook.',
      whatUr: 'Alag-alag API endpoints ka collection: mobile SMS receive karna, frontend ko JSON stats dena, printable statement banana, aur webhook register karna.',
      why: 'Keeps REST API endpoints cleanly separated from the main gateway login logic.',
      symbols: ['apiRoutes', '/sms/webhook', '/stats', '/export/pdf', '/setup-webhook'],
      links: ['domain_services', 'db_layer', 'telegram_user']
    },
    {
      id: 'personal_bot',
      zone: 'z_bots',
      x: 575, y: 75, w: 200, h: 110,
      tag: 'BOT • PERSONAL DM',
      title: '🤖 Personal Bot',
      sub: 'src/telegram/bot.ts',
      layer: 'Telegram Orchestrator',
      path: 'src/telegram/bot.ts',
      whatEn: 'Validates secret token, delegates group chats to GroupBot, checks TelegramAuthGuard whitelist, records short-term memory, and routes slash commands, voice, PDF, photos, splits, and text messages.',
      whatUr: 'Personal chat bot ka dimagh: user authorized hai ya nahi check karta hai, aur voice/photo/text/command ko sahi handler ke paas bhejta hai.',
      why: 'Acts as the traffic controller for all private Telegram interactions before calling AI or database services.',
      symbols: ['TelegramBotHandler', 'CallbackQueryHandler', 'TelegramCommandHandler', 'TxPresenter'],
      links: ['group_bot', 'ai_engine', 'domain_services', 'db_layer']
    },
    {
      id: 'group_bot',
      zone: 'z_bots',
      x: 575, y: 250, w: 200, h: 110,
      tag: 'BOT • GROUP CHAT',
      title: '👥 Group Lunch Bot',
      sub: 'src/telegram/groupBot.ts',
      layer: 'Group Orchestrator',
      path: 'src/telegram/groupBot.ts',
      whatEn: 'Handles Telegram group chats: parses lunch/dinner bills, assigns #B-XXXX codes, tracks paid/unpaid members, logs SHA-256 audit records, and uses GroupMongoDBClient so personal data stays isolated.',
      whatUr: 'Office ya doston ke group chat mein khane ke bills split karta hai aur har change ka tamper-proof audit log rakhta hai.',
      why: 'Enforces strict privacy isolation between shared group bills and your private bank balances.',
      symbols: ['TelegramGroupBotHandler', 'GroupCommands', 'GroupCallbacks', 'GroupPresenter'],
      links: ['group_services', 'ai_engine', 'db_layer']
    },
    {
      id: 'ui_ssr',
      zone: 'z_bots',
      x: 575, y: 585, w: 200, h: 95,
      tag: 'SSR • HTML + CSS',
      title: '🖥️ SSR Dashboard',
      sub: 'src/ui/dashboard.ts',
      layer: 'Presentation Layer',
      path: 'src/ui/',
      whatEn: 'Server-side renders the dark-themed HTML overview page directly on the Worker with KPI cards, wallets, counterparties, categories, and XSS/CSV formula injection protection.',
      whatUr: 'Server par hi HTML dashboard page bana kar browser ko bhejta hai, aur escapeHtml / sanitizeCsvCell se security attacks rokta hai.',
      why: 'Works instantly with zero client build step when opening the Worker root URL.',
      symbols: ['renderDashboardHtml', 'escapeHtml', 'sanitizeCsvCell', 'dashboardCss'],
      links: ['db_layer', 'domain_services']
    },
    {
      id: 'ai_engine',
      zone: 'z_services',
      x: 842, y: 75, w: 210, h: 115,
      tag: 'WORKERS AI • LLM',
      title: '🧠 AI Engine Facade',
      sub: 'src/services/ai.ts + ai/',
      layer: 'AI Intelligence Layer',
      path: 'src/services/ai/',
      whatEn: 'Unified AIService facade delegating to 10 modules: IntentClassifier, TextParser (Llama 3.2 3B + heuristic fallback), VoiceService (Whisper), VisionService (Llama Vision), QueryService, Advisor, Memory, Slot-Filling, Currency FX, and PromptGuard.',
      whatUr: 'Poora AI dimagh: Urdu/English voice ko text banana, bill photo parhna, Roman Urdu text se amount/category nikalna, aur prompt injection rokna.',
      why: 'Separates AI prompts, safety guards, and fallbacks into clean single-purpose files behind one AIService facade.',
      symbols: ['AIService', 'TransactionTextParser', 'VoiceTranscriptionService', 'VisionReceiptService', 'PromptGuard', 'MemoryService'],
      links: ['domain_services', 'db_layer']
    },
    {
      id: 'domain_services',
      zone: 'z_services',
      x: 842, y: 255, w: 210, h: 120,
      tag: 'DOMAIN • LOGIC',
      title: '⚙️ Finance & Security',
      sub: 'src/services/*.ts',
      layer: 'Business Logic Layer',
      path: 'src/services/',
      whatEn: 'Core engines: AccountService (25+ PK banks), MerchantRegistry (~40 PK merchants), PersonResolver (Fuse.js), PiiFilter (CNIC/Card/OTP redaction), TemporalResolver (PKT + HMAC), BudgetAlerts, Health/Runway, Cashflow, SMS/PDF Parsers, RateLimiter.',
      whatUr: 'Project ke business rules: Pakistani banks aur dukaanon ki pehchan, CNIC/OTP chhupana, udhaar merge suggestions, aur financial health/runway calculate karna.',
      why: 'Keeps reusable financial math and security rules independent of Telegram or HTTP.',
      symbols: ['AccountService', 'MerchantRegistry', 'PersonResolver', 'PiiFilter', 'FinancialHealthService', 'SmsParserService', 'LoginRateLimiter'],
      links: ['db_layer']
    },
    {
      id: 'group_services',
      zone: 'z_services',
      x: 842, y: 440, w: 210, h: 105,
      tag: 'SPLIT • AUDIT • QR',
      title: '🤝 Split, Audit & Raast',
      sub: 'groupExpense, audit, raast',
      layer: 'Group & Payment Logic',
      path: 'src/services/group/',
      whatEn: 'Handles group bill parsing, SettlementCalculator, Splitwise DebtSimplifier (minimum cash flow), SHA-256 AuditService, and EMVCo Raast QR / payment link generation.',
      whatUr: 'Group ke bills barabar ya custom hisson mein baantna, kam se kam transfers nikalna, SHA-256 audit hash lagana aur Raast QR link banana.',
      why: 'Ensures mathematical fairness and cryptographic proof when multiple people share expenses.',
      symbols: ['GroupExpenseService', 'SettlementCalculator', 'DebtSimplifier', 'AuditService', 'RaastQrService'],
      links: ['db_layer']
    },
    {
      id: 'db_layer',
      zone: 'z_storage',
      x: 1122, y: 195, w: 215, h: 120,
      tag: 'FACADE • 10 REPOS',
      title: '🗂️ DB Facade & Repos',
      sub: 'src/db/mongodb.ts + repos/',
      layer: 'Data Access Layer',
      path: 'src/db/',
      whatEn: 'MongoDBClient & privacy-isolated GroupMongoDBClient wrap 10 domain repositories (transactions, accounts, persons, budgets, goals, reminders, groupExpenses, groupAudits, kametis, whitelist).',
      whatUr: 'Database ka manager: har table ke liye alag repository class hai, aur GroupMongoDBClient personal data ko group bot se door rakhta hai.',
      why: 'Repository Pattern lets the rest of the app switch cleanly between Neon Postgres and InMemoryMockStore.',
      symbols: ['MongoDBClient', 'GroupMongoDBClient', 'TransactionRepository', 'AccountRepository', 'PersonRepository', 'KametiRepository'],
      links: ['neon_db']
    },
    {
      id: 'neon_db',
      zone: 'z_storage',
      x: 1122, y: 395, w: 215, h: 110,
      tag: 'STORAGE • SQL / MOCK',
      title: '🗄️ Neon Postgres / Mock',
      sub: 'neonClient.ts & mockStore.ts',
      layer: 'Persistence Engine',
      path: 'src/db/neonClient.ts',
      whatEn: 'NeonPostgresClient executes parameterized SQL over HTTPS (@neondatabase/serverless) and auto-creates 9 tables. If DATABASE_URL is absent, InMemoryMockStore acts as an instant fallback.',
      whatUr: 'Asal database jahan data save hota hai. Neon serverless Postgres HTTPS par chalta hai, aur local test ke waqt MockStore memory mein kaam chala deta hai.',
      why: 'Cloudflare Workers do not support traditional TCP Postgres sockets natively; Neon HTTP works with zero cold-start socket issues.',
      symbols: ['NeonPostgresClient', 'InMemoryMockStore', 'ensureSchema()'],
      links: []
    },
    {
      id: 'root_config',
      zone: 'z_storage',
      x: 1122, y: 580, w: 215, h: 100,
      tag: 'SCHEMA • TESTS',
      title: '📐 Prisma, Config & Tests',
      sub: 'prisma/, wrangler, scripts/',
      layer: 'Tooling & QA',
      path: 'prisma/schema.prisma',
      whatEn: 'Defines 11 Prisma models (Account, Transaction, Person, BudgetCap, SavingsGoal, Reminder, GroupExpense, GroupAudit, Kameti, WhitelistEntry, UserMemory), Wrangler bindings, and 39 unit + 6 E2E test suites.',
      whatUr: 'Database tables ka naksha (schema), Cloudflare deployment settings (wrangler.toml), aur project ko verify karne wale unit & E2E test scripts.',
      why: 'Provides a single source of truth for schema design and automated regression testing.',
      symbols: ['schema.prisma', 'wrangler.toml', 'test-services.ts', 'test-bots-e2e.ts'],
      links: []
    }
  ],

  edges: [
    { id: 'e_tg_gw', from: 'telegram_user', to: 'gateway' },
    { id: 'e_sms_api', from: 'android_app', to: 'api_routes' },
    { id: 'e_web_gw', from: 'web_clients', to: 'gateway' },
    { id: 'e_web_api', from: 'web_clients', to: 'api_routes' },
    { id: 'e_cron_gw', from: 'cron_trigger', to: 'gateway' },
    { id: 'e_gw_pbot', from: 'gateway', to: 'personal_bot' },
    { id: 'e_gw_gbot', from: 'gateway', to: 'group_bot' },
    { id: 'e_gw_ui', from: 'gateway', to: 'ui_ssr' },
    { id: 'e_pbot_gbot', from: 'personal_bot', to: 'group_bot' },
    { id: 'e_pbot_ai', from: 'personal_bot', to: 'ai_engine' },
    { id: 'e_pbot_dom', from: 'personal_bot', to: 'domain_services' },
    { id: 'e_pbot_db', from: 'personal_bot', to: 'db_layer' },
    { id: 'e_gbot_grp', from: 'group_bot', to: 'group_services' },
    { id: 'e_gbot_ai', from: 'group_bot', to: 'ai_engine' },
    { id: 'e_gbot_db', from: 'group_bot', to: 'db_layer' },
    { id: 'e_api_dom', from: 'api_routes', to: 'domain_services' },
    { id: 'e_api_db', from: 'api_routes', to: 'db_layer' },
    { id: 'e_ui_db', from: 'ui_ssr', to: 'db_layer' },
    { id: 'e_ai_dom', from: 'ai_engine', to: 'domain_services' },
    { id: 'e_dom_db', from: 'domain_services', to: 'db_layer' },
    { id: 'e_grp_db', from: 'group_services', to: 'db_layer' },
    { id: 'e_db_neon', from: 'db_layer', to: 'neon_db' }
  ],

  scenarios: {
    overview: {
      title: 'Full Architecture Tour (Big Picture)',
      steps: [
        {
          node: 'telegram_user',
          edge: null,
          title: '1. Multiple Ways Data Enters',
          vocab: ['Client', 'Webhook', 'Multi-Modal Input'],
          en: 'Everything starts when you send a text, voice note, receipt photo, or PDF in Telegram — or when your phone or browser triggers the app.',
          ur: 'Sab se pehle input Telegram chat (text, voice, photo, PDF), Android SMS app, ya Web Dashboard se aata hai.'
        },
        {
          node: 'gateway',
          edge: 'e_tg_gw',
          title: '2. Hono Edge Gateway Checks Entry',
          vocab: ['Edge Runtime', 'Hono Router', 'Webhook Endpoint'],
          en: 'Your request lands on Cloudflare Workers inside src/index.ts. Hono routes /api/telegram/webhook to the Personal Bot and protects the web dashboard with a timing-safe passcode.',
          ur: 'Request Cloudflare Worker ke main darwaze src/index.ts par aati hai. Hono router faisla karta hai ke isay Telegram bot ke paas bhejna hai ya dashboard par.'
        },
        {
          node: 'personal_bot',
          edge: 'e_gw_pbot',
          title: '3. Personal Bot Guards & Routes',
          vocab: ['Authorization Guard', 'Whitelist', 'Orchestrator'],
          en: 'TelegramBotHandler verifies the secret header and TelegramAuthGuard whitelist. Authorized messages are recorded in MemoryService and routed by type: command, voice, photo, PDF, or text.',
          ur: 'Personal Bot check karta hai ke aap authorized user hain ya nahi, aur message ki qism dekh kar usay sahi handler ke paas bhejta hai.'
        },
        {
          node: 'ai_engine',
          edge: 'e_pbot_ai',
          title: '4. Cloudflare Workers AI Understands Input',
          vocab: ['Facade Pattern', 'LLM', 'Whisper', 'PromptGuard'],
          en: 'AIService cleans prompt injections, converts Whisper voice audio or Vision receipt images, injects your financial memory, and uses Llama 3.2 to extract structured JSON.',
          ur: 'AI Engine voice ko text, photo ko amount, aur Roman Urdu sentence ko structured JSON (amount, category, account) mein badalta hai.'
        },
        {
          node: 'domain_services',
          edge: 'e_ai_dom',
          title: '5. Pakistani Finance & Security Rules Run',
          vocab: ['PII Redaction', 'Fuzzy Matching', 'HMAC-SHA256'],
          en: 'Domain services normalize "1.5 hazar" to 1500, redact CNIC/OTP/phone numbers, detect Pakistani banks and merchants, match friends via Fuse.js, and sign records with HMAC.',
          ur: 'Domain services "1.5 hazar" ko 1500 banati hain, CNIC/OTP redact karti hain, Pakistani banks/dukaan pehchanti hain aur record par security signature lagati hain.'
        },
        {
          node: 'db_layer',
          edge: 'e_dom_db',
          title: '6. Repositories Organize Data Access',
          vocab: ['Repository Pattern', 'Privacy Isolation'],
          en: 'MongoDBClient routes each action to one of 10 dedicated repositories, while GroupMongoDBClient keeps group chats strictly isolated from private personal accounts.',
          ur: 'Database Facade har kaam ko us ki specific repository (transactions, accounts, kametis) ke hawale karta hai aur group data ko personal data se alag rakhta hai.'
        },
        {
          node: 'neon_db',
          edge: 'e_db_neon',
          title: '7. Neon Serverless Postgres Persists Data',
          vocab: ['Serverless SQL', 'HTTP Query', 'Mock Fallback'],
          en: 'NeonPostgresClient saves rows over HTTPS (port 443) so Cloudflare Workers never hit TCP socket limits. Without a DB URL, InMemoryMockStore keeps local tests running.',
          ur: 'Aakhir mein data HTTPS ke zariye Neon PostgreSQL mein save hota hai — aur agar database configured na ho to InMemoryMockStore fallback ban jata hai.'
        },
        {
          node: 'ui_ssr',
          edge: 'e_gw_ui',
          title: '8. Dashboards & Daily Digests Report Back',
          vocab: ['SSR HTML', 'React Mini App', 'Cron Trigger'],
          en: 'You can review everything anytime on the SSR Web Dashboard, the React Telegram Mini App, CSV/PDF exports, or automated morning Cron digests.',
          ur: 'Aap apna poora hisaab SSR web dashboard, Telegram Mini App, PDF/CSV export, ya subah ke automatic Cron digest mein dekh sakte hain.'
        }
      ]
    },

    voice: {
      title: 'Scenario 1: Urdu Voice Note ("JazzCash se 1500 petrol ke liye diye")',
      steps: [
        {
          node: 'telegram_user',
          edge: null,
          title: '1. User Sends Voice Message',
          vocab: ['Voice Note', 'file_id'],
          en: 'In Telegram DM, you record an Urdu voice note: "Bhai JazzCash se 1500 petrol ke liye diye" and hit send.',
          ur: 'Aap Telegram par Urdu mein voice note record karke bhejte hain ke JazzCash se 1500 petrol ke liye diye.'
        },
        {
          node: 'gateway',
          edge: 'e_tg_gw',
          title: '2. Webhook Hits Cloudflare Worker',
          vocab: ['POST Webhook', 'Secret Header'],
          en: 'Telegram servers POST the update JSON (containing msg.voice.file_id) to /api/telegram/webhook on src/index.ts.',
          ur: 'Telegram server turant aap ke Worker ke /api/telegram/webhook URL par JSON packet bhejta hai.'
        },
        {
          node: 'personal_bot',
          edge: 'e_gw_pbot',
          title: '3. Auth Guard & Voice Route',
          vocab: ['TelegramAuthGuard', 'VoiceHandler'],
          en: 'bot.ts verifies X-Telegram-Bot-Api-Secret-Token and checks your user ID against the whitelist, then passes msg.voice to VoiceHandler.',
          ur: 'bot.ts secret token aur whitelist check karke voice message ko VoiceHandler ke paas bhejta hai.'
        },
        {
          node: 'ai_engine',
          edge: 'e_pbot_ai',
          title: '4. Whisper Translates + Llama Parses JSON',
          vocab: ['Whisper AI', 'IntentClassifier', 'TransactionTextParser'],
          en: 'VoiceHandler downloads the audio bytes. VoiceService runs Whisper (task: translate) to get English text, then TransactionTextParser extracts { type: "expense", amount: 1500, account: "JazzCash" }.',
          ur: 'Whisper audio ko English text mein badalta hai, phir Llama 3.2 aur rules us mein se amount 1500, account JazzCash aur category Transportation nikalte hain.'
        },
        {
          node: 'domain_services',
          edge: 'e_ai_dom',
          title: '5. Merchant, PII & Budget Pacing Check',
          vocab: ['MerchantRegistry', 'PiiFilter', 'BudgetAlertService'],
          en: 'MerchantRegistry maps "petrol" to Transportation, PiiFilter strips any sensitive numbers, and BudgetAlertService checks if your monthly limit is close.',
          ur: 'MerchantRegistry petrol ko Transportation category deta hai, PiiFilter sensitive numbers chhupata hai, aur BudgetAlertService limit check karta hai.'
        },
        {
          node: 'db_layer',
          edge: 'e_pbot_db',
          title: '6. Pending Confirmation + Inline Buttons',
          vocab: ['TxPresenter', 'HMAC-SHA256', 'Human-in-the-Loop'],
          en: 'TxPresenter signs the record with an HMAC evidenceHash, saves it as pending_confirmation, and sends you a Telegram card with Confirm / Edit Account / Cancel buttons.',
          ur: 'TxPresenter record ko pending_confirmation ke taur par save karke aap ko Confirm / Account Change / Cancel ke buttons dikhata hai.'
        },
        {
          node: 'neon_db',
          edge: 'e_db_neon',
          title: '7. Tap Confirm -> Balance & Memory Updated',
          vocab: ['TransactionCallbacks', 'MemoryService', 'Neon Postgres'],
          en: 'When you tap Confirm, TransactionCallbacks verifies the evidenceHash, marks it confirmed, deducts 1500 from JazzCash in Neon Postgres, and updates your long-term MemoryService.',
          ur: 'Confirm dabate hi TransactionCallbacks hash verify karke JazzCash se 1500 minus karta hai aur aap ki preferred account memory update kar deta hai.'
        }
      ]
    },

    sms: {
      title: 'Scenario 2: Android Bank SMS Auto-Sync',
      steps: [
        {
          node: 'android_app',
          edge: null,
          title: '1. Bank SMS Arrives on Android Phone',
          vocab: ['BroadcastReceiver', 'SMS_RECEIVED'],
          en: 'Your phone receives an SMS from HBL, UBL, Meezan, JazzCash, or EasyPaisa. SmsReceiver.java (or NotificationListener.java) intercepts it in the background.',
          ur: 'Phone par bank ya wallet ka SMS ya notification aate hi Android ka SmsReceiver.java usay background mein pakar leta hai.'
        },
        {
          node: 'api_routes',
          edge: 'e_sms_api',
          title: '2. Mobile POSTs Alert to /api/sms/webhook',
          vocab: ['HTTP POST', 'JSON Payload', 'WebhookService'],
          en: 'The mobile app sends { sender, body } as JSON to /api/sms/webhook in src/routes/apiRoutes.ts.',
          ur: 'Mobile app us SMS ka sender aur text JSON bana kar Worker ke /api/sms/webhook endpoint par bhejti hai.'
        },
        {
          node: 'domain_services',
          edge: 'e_api_dom',
          title: '3. Deterministic SmsParserService Runs',
          vocab: ['Regex Parsing', 'Trx ID Stripping', 'PiiFilter'],
          en: 'SmsParserService strips Reference/Trx IDs so they are not mistaken for money, extracts the exact PKR amount, detects the bank, and matches MerchantRegistry + PiiFilter.',
          ur: 'SmsParserService pehle Trx ID numbers hatata hai taake galat amount na nikle, phir bank, amount aur merchant pehchanta hai.'
        },
        {
          node: 'db_layer',
          edge: 'e_api_db',
          title: '4. Transaction Saved & Balance Updated',
          vocab: ['createTransaction', 'updateAccountBalance'],
          en: 'apiRoutes calls db.createTransaction with status "confirmed" and updates the detected bank/wallet balance automatically.',
          ur: 'Backend turant transaction ko confirmed save karta hai aur us bank account ka balance update kar deta hai.'
        },
        {
          node: 'neon_db',
          edge: 'e_db_neon',
          title: '5. Neon Postgres Persists & Bot Pings You',
          vocab: ['Neon SQL', 'TelegramApiClient'],
          en: 'The updated balance is stored in Neon Postgres, and TelegramApiClient sends a confirmation message directly to your Telegram chat.',
          ur: 'Data Neon Postgres mein save hone ke baad bot aap ko Telegram par message bhej deta hai ke bank SMS auto-log ho gaya!'
        }
      ]
    },

    group: {
      title: 'Scenario 3: Office Group Lunch Split & Immutable Audit',
      steps: [
        {
          node: 'telegram_user',
          edge: null,
          title: '1. Lunch Bill Posted in Group Chat',
          vocab: ['Group Chat', 'Bot Mention'],
          en: 'Someone writes in the office Telegram group: "Paid 6000 for biryani lunch with @Ali @Bilal @Usman".',
          ur: 'Office ke Telegram group mein koi likhta hai ke biryani lunch ke 6000 maine diye, Ali, Bilal aur Usman shamil hain.'
        },
        {
          node: 'gateway',
          edge: 'e_tg_gw',
          title: '2. Gateway Routes to Group Bot',
          vocab: ['groupBot.ts', 'Chat Type Detection'],
          en: 'Webhook hits src/index.ts, and TelegramBotHandler sees chatType === "group" (or group-webhook), handing off to TelegramGroupBotHandler.',
          ur: 'Gateway ya Personal Bot dekhta hai ke yeh group chat hai, is liye control TelegramGroupBotHandler ko de deta hai.'
        },
        {
          node: 'group_bot',
          edge: 'e_gw_gbot',
          title: '3. Group Bot Isolates Context & Excludes Bots',
          vocab: ['isBotHandle', 'Bill Code #B-XXXX'],
          en: 'groupBot.ts parses the bill, filters out bot handles like @quantum_lunch_bot so the bot is never charged, calculates per-person share, and generates a #B-XXXX bill code.',
          ur: 'Group Bot bill parse karta hai, bot ke apne @username ko hissay se nikalta hai, aur ek unique #B-XXXX bill code banata hai.'
        },
        {
          node: 'group_services',
          edge: 'e_gbot_grp',
          title: '4. Settlement Math & SHA-256 Audit Hash',
          vocab: ['SettlementCalculator', 'AuditService', 'SHA-256'],
          en: 'SettlementCalculator computes who owes whom across days, and AuditService computes a cryptographic SHA-256 evidenceHash for the BILL_LOGGED action.',
          ur: 'SettlementCalculator sab ke hisaab barabar karta hai aur AuditService SHA-256 digital fingerprint banata hai taake koi record badal na sake.'
        },
        {
          node: 'db_layer',
          edge: 'e_grp_db',
          title: '5. Privacy-Isolated GroupMongoDBClient',
          vocab: ['Privacy Boundary', 'group_expenses', 'group_audit_logs'],
          en: 'GroupMongoDBClient writes only to group_expenses and group_audit_logs. It cannot read your personal wallets, salary, or private transactions.',
          ur: 'GroupMongoDBClient sirf group tables mein likhta hai — is ke paas aap ke personal bank balances ka koi access nahi hota.'
        },
        {
          node: 'neon_db',
          edge: 'e_db_neon',
          title: '6. Interactive Bill Card Posted to Group',
          vocab: ['GroupPresenter', 'Mark Paid Callback'],
          en: 'Data lands in Neon Postgres and GroupPresenter posts an interactive card where members tap "Mark Paid" or run /groupledger and /audit anytime.',
          ur: 'Database mein save hone ke baad group mein interactive card aata hai jahan har member "Mark Paid" button daba sakta hai.'
        }
      ]
    },

    dashboard: {
      title: 'Scenario 4: Passcode Web Dashboard & React Mini App',
      steps: [
        {
          node: 'web_clients',
          edge: null,
          title: '1. User Opens Web URL or Telegram Mini App',
          vocab: ['SSR vs SPA', 'Telegram Mini App'],
          en: 'You either open the Worker root URL (/) in a browser, or launch the React 18 Vite Mini App inside Telegram.',
          ur: 'Aap browser mein root website kholte hain ya Telegram ke andar React Mini App open karte hain.'
        },
        {
          node: 'gateway',
          edge: 'e_web_gw',
          title: '2. Passcode, Rate Limiter & Session Cookie',
          vocab: ['LoginRateLimiter', 'Timing-Safe SHA-256', 'HttpOnly Cookie'],
          en: 'src/index.ts checks LoginRateLimiter (locks IP for 15m after 5 wrong tries), verifies DASHBOARD_PASSCODE using constant-time XOR over SHA-256 hashes, and sets an HttpOnly session cookie.',
          ur: 'src/index.ts brute-force attacks rokne ke liye 5 galat attempts par lock lagata hai, timing-safe SHA-256 se passcode verify karke secure cookie set karta hai.'
        },
        {
          node: 'api_routes',
          edge: 'e_web_api',
          title: '3. Mini App Calls /api/stats',
          vocab: ['REST JSON API', 'GET /api/stats'],
          en: 'The React frontend fetches GET /api/stats (or /api/export/pdf for printable statements) from apiRoutes.ts.',
          ur: 'React Mini App /api/stats se mahine ki income, expense, categories, accounts aur person ledger JSON format mein mangwati hai.'
        },
        {
          node: 'db_layer',
          edge: 'e_api_db',
          title: '4. Parallel Database Queries Run',
          vocab: ['Promise.all', 'TransactionRepository'],
          en: 'Both SSR dashboard and /api/stats use Promise.all to query monthly stats, accounts, persons, and recent transactions simultaneously.',
          ur: 'Promise.all ki madad se stats, accounts aur transactions ek hi waqt parallel mein fetch kiye jate hain taake page fast khule.'
        },
        {
          node: 'neon_db',
          edge: 'e_db_neon',
          title: '5. Neon Returns Aggregated PKR Metrics',
          vocab: ['SQL Aggregation', 'Asia/Karachi PKT'],
          en: 'Neon Postgres returns confirmed records filtered by the user’s Asia/Karachi month so midnight timezone bugs never happen.',
          ur: 'Neon Postgres Pakistan timezone (Asia/Karachi) ke mutabiq mahine ka data bhejta hai.'
        },
        {
          node: 'ui_ssr',
          edge: 'e_gw_ui',
          title: '6. Safe Sanitized UI & CSV Export Rendered',
          vocab: ['XSS Prevention', 'CSV Formula Guard'],
          en: 'renderDashboardHtml escapes every string with escapeHtml() against XSS, and both UIs sanitize CSV cells against Excel formula injection.',
          ur: 'Dashboard har text ko escapeHtml se clean karke dikhata hai aur CSV export mein Excel formula injection se bachao karta hai.'
        }
      ]
    }
  },

  folders: [
    {
      name: 'Root & Prisma Schema',
      files: [
        { name: 'package.json', path: 'package.json', node: 'root_config', role: 'Dependencies & npm scripts (dev, deploy, test, typecheck)', ur: 'Project ki libraries (Hono, Neon, Fuse.js, Prisma) aur run commands yahan define hain.', why: 'Node/npm ko batata hai kaun se packages install aur scripts chalani hain.', symbols: ['scripts.dev', 'scripts.deploy', 'scripts.test'] },
        { name: 'wrangler.toml', path: 'wrangler.toml', node: 'root_config', role: 'Cloudflare Workers runtime, [ai] binding & env vars', ur: 'Cloudflare deployment file jo Workers AI binding aur Asia/Karachi timezone set karti hai.', why: 'Cloudflare ko batata hai code kaise aur kis environment mein chalana hai.', symbols: ['binding = "AI"', 'USER_TIMEZONE = "Asia/Karachi"'] },
        { name: 'tsconfig.json', path: 'tsconfig.json', node: 'root_config', role: 'Strict TypeScript compiler settings for Workers', ur: 'TypeScript ki strict checking rules set karta hai.', why: 'Bugs ko deploy hone se pehle compile time par pakarne ke liye.', symbols: ['strict: true', '@cloudflare/workers-types'] },
        { name: '.env.example', path: '.env.example', node: 'root_config', role: 'Required secret keys template', ur: 'Telegram tokens, Neon DB URL aur passcode ki example list.', why: 'Naye developer ko guide karta hai ke kaun se secrets chahiye.', symbols: ['TELEGRAM_BOT_TOKEN', 'DATABASE_URL', 'DASHBOARD_PASSCODE'] },
        { name: 'README.md', path: 'README.md', node: 'root_config', role: 'Project features & setup guide', ur: 'Project ka taaruf aur step-by-step setup instructions.', why: 'Documentation ke liye.', symbols: ['Quick Setup Guide', 'Tech Stack'] },
        { name: 'prisma/schema.prisma', path: 'prisma/schema.prisma', node: 'root_config', role: '11 PostgreSQL data models blueprint', ur: 'Database ke tamam 11 tables aur un ke columns ka naqsha.', why: 'Single source of truth for relational database schema.', symbols: ['Account', 'Transaction', 'Person', 'BudgetCap', 'SavingsGoal', 'Kameti', 'UserMemory'] }
      ]
    },
    {
      name: 'src/ (Gateway & API Routes)',
      files: [
        { name: 'index.ts', path: 'src/index.ts', node: 'gateway', role: 'Main Hono entrypoint, dashboard auth, webhooks & cron export', ur: 'Backend ka main gate: webhooks, passcode login aur cron sab yahin se guzarte hain. (Note: lines 14-27 mein AUTH_API_KEY eval block hai jise security ke liye review karna chahiye.)', why: 'Cloudflare Workers ko ek default { fetch, scheduled } object chahiye hota hai.', symbols: ['app', 'isPasscodeValid', 'fetch', 'scheduled'] },
        { name: 'routes/apiRoutes.ts', path: 'src/routes/apiRoutes.ts', node: 'api_routes', role: 'REST endpoints, SMS/Email webhooks, PDF print & backup', ur: 'Mobile SMS, email alerts, frontend stats, PDF print statement aur Telegram webhook setup endpoints.', why: 'HTTP routes ko modular aur clean rakhne ke liye.', symbols: ['apiRoutes', '/sms/webhook', '/email/webhook', '/stats', '/export/pdf', '/backup'] }
      ]
    },
    {
      name: 'src/db/ (Database & Repositories)',
      files: [
        { name: 'types.ts', path: 'src/db/types.ts', node: 'db_layer', role: 'All TypeScript interfaces & Cloudflare Env bindings', ur: 'Transaction, Person, Account, Kameti aur Env ke exact data structures.', why: 'Type safety across the entire codebase.', symbols: ['Transaction', 'Person', 'Account', 'Kameti', 'GroupAuditLog', 'Env'] },
        { name: 'neonClient.ts', path: 'src/db/neonClient.ts', node: 'neon_db', role: 'Serverless Neon Postgres HTTP client & auto-DDL', ur: 'HTTPS ke zariye PostgreSQL queries chalata hai aur 9 tables auto-create karta hai.', why: 'Workers mein TCP socket ke baghair fast SQL queries chalane ke liye.', symbols: ['NeonPostgresClient', 'query()', 'ensureSchema()'] },
        { name: 'mockStore.ts', path: 'src/db/mockStore.ts', node: 'neon_db', role: 'Singleton in-memory fallback store with seeded PK wallets', ur: 'Jab DATABASE_URL na ho to RAM mein temporary database ki tarah kaam karta hai.', why: 'Local tests aur zero-config demos bina database setup ke chalane ke liye.', symbols: ['InMemoryMockStore', 'getInstance()'] },
        { name: 'mongodb.ts', path: 'src/db/mongodb.ts', node: 'db_layer', role: 'MongoDBClient facade + isolated GroupMongoDBClient', ur: 'Tamam 10 repositories ko jorta hai aur Group Bot ke liye private data hide rakhta hai.', why: 'Facade Pattern + Strict Privacy Isolation between personal & group data.', symbols: ['MongoDBClient', 'GroupMongoDBClient'] },
        { name: 'client.ts', path: 'src/db/client.ts', node: 'db_layer', role: 'Legacy Mongo-to-Postgres execute() adapter (unused)', ur: 'Purana adapter jo MongoDB syntax ko Postgres SQL mein badalta tha; ab use nahi hota.', why: 'Migration history ka hissa.', symbols: ['MongoDBAtlasClient'] },
        { name: 'repositories/transactionRepo.ts', path: 'src/db/repositories/transactionRepo.ts', node: 'db_layer', role: 'CRUD & monthly income/expense aggregation', ur: 'Transactions save, update, undo ke liye last fetch aur mahine ke stats nikalta hai.', why: 'Transaction SQL queries ko ek jagah rakhne ke liye.', symbols: ['TransactionRepository', 'getMonthlyStats', 'getLastConfirmed'] },
        { name: 'repositories/accountRepo.ts', path: 'src/db/repositories/accountRepo.ts', node: 'db_layer', role: 'Wallets/banks upsert & balance updates', ur: 'JazzCash, EasyPaisa, Meezan waghera ke balances set aur plus/minus karta hai.', why: 'Account balance logic encapsulate karne ke liye.', symbols: ['AccountRepository', 'setBalance', 'updateBalance'] },
        { name: 'repositories/personRepo.ts', path: 'src/db/repositories/personRepo.ts', node: 'db_layer', role: 'Counterparties, aliases & duplicate person merge', ur: 'Dost/client records, aliases aur duplicate profiles ko ek mein merge karta hai.', why: 'Udhaar aur person ledger clean rakhne ke liye.', symbols: ['PersonRepository', 'findByNameOrAlias', 'merge'] },
        { name: 'repositories/budgetRepo.ts', path: 'src/db/repositories/budgetRepo.ts', node: 'db_layer', role: 'Monthly category budget caps', ur: 'Har category ki monthly kharch limit save aur read karta hai.', why: 'Budget alerts ke liye limits store karne ko.', symbols: ['BudgetRepository', 'setLimit'] },
        { name: 'repositories/goalRepo.ts', path: 'src/db/repositories/goalRepo.ts', node: 'db_layer', role: 'Savings goals & progress updates', ur: 'Savings targets aur un ki progress track karta hai.', why: 'Goals data alag rakhne ke liye.', symbols: ['GoalRepository', 'setGoal', 'updateProgress'] },
        { name: 'repositories/reminderRepo.ts', path: 'src/db/repositories/reminderRepo.ts', node: 'db_layer', role: 'User reminders persistence', ur: 'User ke banaye hue reminders DB mein save karta hai.', why: 'Morning Cron digest mein reminders dikhane ke liye.', symbols: ['ReminderRepository', 'add'] },
        { name: 'repositories/groupExpenseRepo.ts', path: 'src/db/repositories/groupExpenseRepo.ts', node: 'db_layer', role: 'Group shared bills CRUD', ur: 'Group lunch/dinner bills save, update aur delete karta hai.', why: 'Group bills ko personal transactions se alag table mein rakhne ke liye.', symbols: ['GroupExpenseRepository', 'getByGroupId'] },
        { name: 'repositories/groupAuditRepo.ts', path: 'src/db/repositories/groupAuditRepo.ts', node: 'db_layer', role: 'Append-only group audit logs', ur: 'Group mein har action ka SHA-256 audit log save aur fetch karta hai.', why: 'Financial transparency aur tamper detection ke liye.', symbols: ['GroupAuditRepository', 'create'] },
        { name: 'repositories/kametiRepo.ts', path: 'src/db/repositories/kametiRepo.ts', node: 'db_layer', role: 'Rotating savings committees (Kameti)', ur: 'Kameti members, monthly payments, payout aur next month advance track karta hai.', why: 'Pakistani kameti system ko digitally track karne ke liye.', symbols: ['KametiRepository', 'markPaid', 'markPayoutReceived', 'advanceMonth'] },
        { name: 'repositories/whitelistRepo.ts', path: 'src/db/repositories/whitelistRepo.ts', node: 'db_layer', role: 'Dynamic allowed Telegram users', ur: 'Approved users ko DB mein store aur check karta hai.', why: 'Naye users ko bina code redeploy kiye access dene ke liye.', symbols: ['WhitelistRepository', 'isWhitelisted'] }
      ]
    },
    {
      name: 'src/services/ai/ (AI Engine)',
      files: [
        { name: 'ai.ts', path: 'src/services/ai.ts', node: 'ai_engine', role: 'Unified AIService facade', ur: 'Poore project ke liye AI ka single entry point jo 10 AI sub-modules ko delegate karta hai.', why: 'Facade Pattern: callers ko har AI model ki details jan-ne ki zaroorat nahi.', symbols: ['AIService'] },
        { name: 'ai/intentClassifier.ts', path: 'src/services/ai/intentClassifier.ts', node: 'ai_engine', role: 'Classifies chat vs question vs transaction + language', ur: 'Pehchanta hai message greeting hai, sawal hai ya transaction, aur Roman Urdu vs English detect karta hai.', why: 'Har "Salam" par mehnga LLM parser na chalana pare.', symbols: ['IntentClassifier.detect', 'detectLanguage'] },
        { name: 'ai/textParser.ts', path: 'src/services/ai/textParser.ts', node: 'ai_engine', role: 'Llama 3.2 3B JSON extractor + heuristic fallback', ur: 'Text se amount, type, account, category nikalta hai aur compound bills ko split karta hai.', why: 'Unstructured Roman Urdu/English sentences ko clean database data banane ke liye.', symbols: ['TransactionTextParser.parse', 'parseCompoundExpenses'] },
        { name: 'ai/voiceService.ts', path: 'src/services/ai/voiceService.ts', node: 'ai_engine', role: 'Groq / Workers AI Whisper voice translation', ur: 'Urdu/Punjabi voice note ko English text mein transcribe aur translate karta hai.', why: 'Bina type kiye bol kar kharcha log karne ke liye.', symbols: ['VoiceTranscriptionService.transcribe'] },
        { name: 'ai/visionService.ts', path: 'src/services/ai/visionService.ts', node: 'ai_engine', role: 'Llama 3.2 11B Vision receipt OCR', ur: 'Bill photo ya banking screenshot parh kar amount aur items nikalta hai.', why: 'Receipts ki photo bhej kar automatic entry karne ke liye.', symbols: ['VisionReceiptService.parseReceipt'] },
        { name: 'ai/queryService.ts', path: 'src/services/ai/queryService.ts', node: 'ai_engine', role: 'Context-injected financial Q&A + script guard', ur: 'Aap ke stats context ke sath sawalon ka jawab deta hai aur non-Latin garbage block karta hai.', why: 'Natural language mein hisaab poochhne ke liye.', symbols: ['FinancialQueryService.answer', 'containsDisallowedScript'] },
        { name: 'ai/advisorService.ts', path: 'src/services/ai/advisorService.ts', node: 'ai_engine', role: 'Pakistani investment/saving tips & chat replies', ur: 'Savings rate dekh kar Mutual Funds, T-Bills, Gold ke tips aur friendly chat replies deta hai.', why: 'Sirf tracking nahi, actionable financial advice dene ke liye.', symbols: ['AdvisorService.generateTips', 'generateChatResponse'] },
        { name: 'ai/memoryService.ts', path: 'src/services/ai/memoryService.ts', node: 'ai_engine', role: 'Short-term turns + Neon-backed user preferences', ur: 'Pichli 8 chats aur aap ka preferred account/merchants user_memories table mein yaad rakhta hai.', why: 'Bot waqt ke sath aap ki aadaat seekh kar behtar predictions kare.', symbols: ['MemoryService', 'learnFromTransaction', 'getStructuredMemoryContext'] },
        { name: 'ai/conversationState.ts', path: 'src/services/ai/conversationState.ts', node: 'ai_engine', role: '5-min slot filling & natural correction detector', ur: 'Adhoore message ("kharcha hua") ke baad agla jawab jorta hai aur "galti se / cancel" samajhta hai.', why: 'Multi-turn conversation ko natural rakhne ke liye.', symbols: ['ConversationStateManager'] },
        { name: 'ai/currencyService.ts', path: 'src/services/ai/currencyService.ts', node: 'ai_engine', role: 'Live FX rates (open.er-api.com) to PKR', ur: 'USD, EUR, GBP, AED, SAR ko live rate se PKR mein convert karta hai.', why: 'Freelancers aur foreign transactions sahi PKR mein track karne ke liye.', symbols: ['CurrencyService.convertToPkr', 'refreshLiveRates'] },
        { name: 'ai/promptGuard.ts', path: 'src/services/ai/promptGuard.ts', node: 'ai_engine', role: 'Prompt injection sanitizer', ur: '"Ignore previous instructions" jaise AI manipulation attempts ko filter karta hai.', why: 'AI system prompts ko hacking se bachane ke liye.', symbols: ['PromptGuard.sanitize'] }
      ]
    },
    {
      name: 'src/services/ (Domain & Security)',
      files: [
        { name: 'accountService.ts', path: 'src/services/accountService.ts', node: 'domain_services', role: '25+ Pakistani banks/wallets & auto-registration', ur: 'Meezan, HBL, UBL, JazzCash, EasyPaisa, SadaPay, NayaPay pehchan kar auto-register karta hai.', why: 'Pakistani banking ecosystem ko natively support karne ke liye.', symbols: ['AccountService.detectAccount', 'resolveOrRegisterAccount'] },
        { name: 'merchantRegistry.ts', path: 'src/services/merchantRegistry.ts', node: 'domain_services', role: '~40 Pakistani & global merchant auto-tagger', ur: 'Imtiaz, Foodpanda, Careem, Bykea, K-Electric, Daraz, Netflix ko auto-category deta hai.', why: 'AI par load kam karne aur instant accurate categories dene ke liye.', symbols: ['MerchantRegistry.detectMerchant'] },
        { name: 'personResolver.ts', path: 'src/services/personResolver.ts', node: 'domain_services', role: 'Fuse.js fuzzy person matching & merging', ur: '"Ali K" aur "Ali Khan" ki similarity pakar kar merge suggest karta hai.', why: 'Ek hi insaan ke duplicate ledger ban-ne se rokne ke liye.', symbols: ['PersonResolver.resolvePerson', 'executeMerge'] },
        { name: 'piiFilter.ts', path: 'src/services/piiFilter.ts', node: 'domain_services', role: 'Redacts CNIC, 16-digit card, CVV, OTP, phone', ur: 'Database mein save karne se pehle CNIC, card, CVV, OTP aur mobile number chhupata hai.', why: 'Sensitive banking identity protect karne ke liye.', symbols: ['PiiFilter.redact'] },
        { name: 'temporalResolver.ts', path: 'src/services/temporalResolver.ts', node: 'domain_services', role: 'PKT dates ("kal", "Friday") + HMAC-SHA256 signing', ur: '"aaj/kal" ko PKT dates mein badalta hai aur DB records par HMAC tamper-signature lagata hai.', why: 'Date accuracy aur database tamper detection ke liye.', symbols: ['TemporalResolver.resolveDate', 'generateEvidenceSignature', 'verifyEvidenceSignature'] },
        { name: 'audit.ts', path: 'src/services/audit.ts', node: 'group_services', role: 'Immutable group audit records & SHA-256 hash', ur: 'Group bills ke har action par SHA-256 evidence hash aur audit card banata hai.', why: 'Group mein koi bill edit ya delete hone par proof rakhne ke liye.', symbols: ['AuditService.createAuditRecord', 'formatAuditLogCard'] },
        { name: 'groupExpense.ts', path: 'src/services/groupExpense.ts', node: 'group_services', role: 'Group bill AI/regex parser & bot exclusion', ur: 'Group lunch message parse karta hai, #B-XXXX code deta hai aur bots ko exclude karta hai.', why: 'Group chat ke informal messages ko structured bills banane ke liye.', symbols: ['GroupExpenseService', 'generateBillCode', 'isBotHandle'] },
        { name: 'group/settlementCalculator.ts', path: 'src/services/group/settlementCalculator.ts', node: 'group_services', role: 'Multi-day group net settlement calculator', ur: 'Sab group bills ka net hisaab nikalta hai ke kis ko kitne dene hain.', why: 'Complex group hisaab ko aasan summary banane ke liye.', symbols: ['SettlementCalculator.calculateNetSettlements'] },
        { name: 'groupSplit.ts', path: 'src/services/groupSplit.ts', node: 'domain_services', role: 'Equal, %, exact & share split in personal DM', ur: 'Personal chat mein equal, percentage ya exact hisson mein bill split karta hai.', why: 'Splitwise-style splitting personal ledger mein chalane ke liye.', symbols: ['GroupSplitService.processGroupSplit', 'applyGroupSplit'] },
        { name: 'debtSimplifier.ts', path: 'src/services/debtSimplifier.ts', node: 'group_services', role: 'Minimum cash flow greedy algorithm', ur: 'Aapas ke multiple qarz ko kam se kam direct transfers mein simplify karta hai.', why: '10 transfers ki jagah 2-3 clean settlements nikalne ke liye.', symbols: ['DebtSimplifier.simplifyDebts'] },
        { name: 'budgetAlerts.ts', path: 'src/services/budgetAlerts.ts', node: 'domain_services', role: 'Category limit & high-velocity alerts', ur: 'Budget 80%/100% cross hone ya shuru ke 10 din mein tez kharch par alert deta hai.', why: 'Overspending waqt par rokne ke liye.', symbols: ['BudgetAlertService.checkBudgetAlerts'] },
        { name: 'financialHealthService.ts', path: 'src/services/financialHealthService.ts', node: 'domain_services', role: 'Burn rate, runway days & 0-100 health score', ur: 'Rozana kharch (burn rate), kitne din paise chalenge (runway) aur health score batata hai.', why: 'Financial condition ek nazar mein samajhne ke liye.', symbols: ['FinancialHealthService.calculateMetrics'] },
        { name: 'cashflowProjection.ts', path: 'src/services/cashflowProjection.ts', node: 'domain_services', role: 'Next-payday forecast & dry-spell warning', ur: 'Agli salary tak balance negative hone ka khatra (dry spell) pehle se batata hai.', why: 'Mahine ke aakhir mein paise khatam hone se bachne ke liye.', symbols: ['CashflowProjectionService.calculateProjection'] },
        { name: 'digestService.ts', path: 'src/services/digestService.ts', node: 'domain_services', role: 'Daily morning digest & weekly recap builder', ur: 'Daily aur weekly spending summaries format karta hai.', why: 'Cron aur /digest, /recap commands ke liye.', symbols: ['DigestService.generateDailyDigest', 'generateWeeklyRecap'] },
        { name: 'scheduler.ts', path: 'src/services/scheduler.ts', node: 'cron_trigger', role: 'Cloudflare Workers cron execution handler', ur: 'Scheduled cron par daily balance, alerts aur reminders Telegram par bhejta hai.', why: 'Automated morning briefings ke liye.', symbols: ['ScheduledTaskHandler.handleScheduled'] },
        { name: 'recurring.ts', path: 'src/services/recurring.ts', node: 'domain_services', role: 'Due bills filter with month-end wrap-around', ur: 'Agle 0-3 din mein aane wale recurring bills filter karta hai.', why: 'Bill due dates miss na hon.', symbols: ['RecurringBillService.getUpcomingBillsDue'] },
        { name: 'pdfParser.ts', path: 'src/services/pdfParser.ts', node: 'domain_services', role: 'PDF statement multi-row AI + regex parser', ur: 'Bank statement text se multiple transaction lines extract karta hai.', why: 'Bulk statement import karne ke liye.', symbols: ['PDFStatementParser.parseStatementText'] },
        { name: 'smsParser.ts', path: 'src/services/smsParser.ts', node: 'domain_services', role: 'Bank/wallet SMS transaction extractor', ur: 'Pakistani bank SMS se Trx ID hata kar exact amount, type aur bank nikalta hai.', why: 'Mobile SMS webhook ko deterministic aur fast parse karne ke liye.', symbols: ['SmsParserService.parseSms'] },
        { name: 'emailParser.ts', path: 'src/services/emailParser.ts', node: 'domain_services', role: 'Bank email alert adapter to SmsParserService', ur: 'Bank email ke subject aur body ko SmsParserService se parse karwata hai.', why: 'SMS parsing logic ko emails ke liye reuse karne ko (DRY principle).', symbols: ['EmailParserService.parseEmail'] },
        { name: 'raastQrService.ts', path: 'src/services/raastQrService.ts', node: 'group_services', role: 'Raast URI, EMVCo TLV + CRC16 QR generator', ur: 'Raast payment link aur Pakistani banks ke standard EMVCo QR code string banata hai.', why: 'Doston se foran Raast payment mangwane ke liye.', symbols: ['RaastQrService.generateEmvCoPayload', 'generatePaymentLink'] },
        { name: 'rateLimiter.ts', path: 'src/services/rateLimiter.ts', node: 'domain_services', role: 'Dashboard login brute-force lockout (5 tries / 15m)', ur: 'Dashboard passcode par 5 galat attempts ke baad IP ko 15 minute block karta hai.', why: 'Passcode guessing attacks rokne ke liye.', symbols: ['LoginRateLimiter'] }
      ]
    },
    {
      name: 'src/telegram/ (Personal & Group Bots)',
      files: [
        { name: 'bot.ts', path: 'src/telegram/bot.ts', node: 'personal_bot', role: 'Personal DM webhook controller', ur: 'Personal bot ka central router: auth check, commands, voice, PDF, photos, IBAN saving aur AI text flow.', why: 'Telegram updates ko modular handlers mein baant-ne ke liye.', symbols: ['TelegramBotHandler'] },
        { name: 'groupBot.ts', path: 'src/telegram/groupBot.ts', node: 'group_bot', role: 'Group chat bot controller', ur: 'Group chats mein lunch bills, /markpaid, reminders, audit logs aur group voice/photos handle karta hai.', why: 'Group workflows ko personal finances se isolate rakhne ke liye.', symbols: ['TelegramGroupBotHandler'] },
        { name: 'client/telegramApi.ts', path: 'src/telegram/client/telegramApi.ts', node: 'personal_bot', role: 'Telegram Bot API HTTP wrapper with 5xx retry', ur: 'Telegram API ko messages, edits, callbacks aur file downloads bhejta hai (Cloudflare retry + Markdown fallback ke sath).', why: 'Network errors aur Telegram Markdown parsing glitches handle karne ke liye.', symbols: ['TelegramApiClient'] },
        { name: 'guards/authGuard.ts', path: 'src/telegram/guards/authGuard.ts', node: 'personal_bot', role: 'Env + DB whitelist authorization guard', ur: 'Check karta hai ke message bhejne wala allowed list ya whitelist table mein hai.', why: 'Private financial bot ko strangers se mehfooz rakhne ke liye.', symbols: ['TelegramAuthGuard.isAuthorizedAsync'] },
        { name: 'handlers/txPresenter.ts', path: 'src/telegram/handlers/txPresenter.ts', node: 'personal_bot', role: 'Saves pending tx + HMAC hash + inline card', ur: 'Transaction ko pending save karke Confirm/Edit/Cancel buttons ke sath card dikhata hai.', why: 'AI galti kare to save hone se pehle user approve ya edit kar sake.', symbols: ['TxPresenter.presentTransactionConfirmation'] },
        { name: 'handlers/voiceHandler.ts', path: 'src/telegram/handlers/voiceHandler.ts', node: 'personal_bot', role: 'Downloads & transcribes Telegram voice notes', ur: 'Voice file download karke Whisper se text banata hai aur text pipeline ko deta hai.', why: 'Voice logic ko bot.ts se clean alag rakhne ke liye.', symbols: ['VoiceHandler.handleVoiceNote'] },
        { name: 'handlers/photoHandler.ts', path: 'src/telegram/handlers/photoHandler.ts', node: 'personal_bot', role: 'Downloads receipt photo & runs Vision OCR', ur: 'Photo download karke Llama Vision se bill details nikalta hai.', why: 'Receipt image handling modular rakhne ke liye.', symbols: ['PhotoHandler.handlePhotoReceipt'] },
        { name: 'callbacks.ts', path: 'src/telegram/callbacks.ts', node: 'personal_bot', role: 'Inline button callback router', ur: 'tx_confirm, tx_choose_acc, tx_edit_cat, auth_req jaise button clicks route karta hai.', why: 'Har button action ko alag handler file mein rakhne ke liye.', symbols: ['CallbackQueryHandler'] },
        { name: 'callbacks/transactionCallbacks.ts', path: 'src/telegram/callbacks/transactionCallbacks.ts', node: 'personal_bot', role: 'Confirm, cancel, person merge & split confirm', ur: 'Confirm click par HMAC verify karke balance update aur MemoryService train karta hai.', why: 'Balance sirf user ki confirmation ke baad update ho.', symbols: ['TransactionCallbacks'] },
        { name: 'callbacks/accountCallbacks.ts', path: 'src/telegram/callbacks/accountCallbacks.ts', node: 'personal_bot', role: 'Inline account picker grid', ur: 'Confirmation card par account change karne ke buttons dikhata aur save karta hai.', why: 'Agar AI galat wallet guess kare to 1 tap mein theek ho jaye.', symbols: ['AccountCallbacks'] },
        { name: 'callbacks/categoryCallbacks.ts', path: 'src/telegram/callbacks/categoryCallbacks.ts', node: 'personal_bot', role: 'Inline category selector buttons', ur: 'Food, Groceries, Bills waghera category 1 tap mein change karta hai.', why: 'Category correction aasan banane ke liye.', symbols: ['CategoryCallbacks'] },
        { name: 'callbacks/whitelistCallbacks.ts', path: 'src/telegram/callbacks/whitelistCallbacks.ts', node: 'personal_bot', role: 'Admin approve/deny access requests', ur: 'Naya user access mange to owner ko Approve/Deny buttons bhejta hai.', why: 'Self-service onboarding without editing env vars.', symbols: ['WhitelistCallbacks'] },
        { name: 'commands.ts', path: 'src/telegram/commands.ts', node: 'personal_bot', role: 'Slash commands facade', ur: 'Tamam personal bot slash commands ko ek class mein jama karta hai.', why: 'Clean facade for bot.ts.', symbols: ['TelegramCommandHandler'] },
        { name: 'commands/accountCommands.ts', path: 'src/telegram/commands/accountCommands.ts', node: 'personal_bot', role: '/accounts, /setbalance, /transfer', ur: 'Balances dekhne, initial balance set karne aur account transfer commands.', why: 'Wallet management commands ek file mein rakhne ke liye.', symbols: ['AccountCommands'] },
        { name: 'commands/budgetCommands.ts', path: 'src/telegram/commands/budgetCommands.ts', node: 'personal_bot', role: '/setlimit, /goals', ur: 'Monthly budget caps aur savings goals manage karta hai.', why: 'Budgeting commands modular rakhne ke liye.', symbols: ['BudgetCommands'] },
        { name: 'commands/personCommands.ts', path: 'src/telegram/commands/personCommands.ts', node: 'personal_bot', role: '/persons, /settle, /paylink', ur: 'Counterparty ledger, udhaar settle aur Raast payment link commands.', why: 'Person-to-person hisaab commands ke liye.', symbols: ['PersonCommands'] },
        { name: 'commands/kametiCommands.ts', path: 'src/telegram/commands/kametiCommands.ts', node: 'personal_bot', role: '/kameti lifecycle commands', ur: 'Kameti create, payment mark, payout aur next month advance chalata hai.', why: 'Committee management commands ke liye.', symbols: ['KametiCommands'] },
        { name: 'commands/exportCommand.ts', path: 'src/telegram/commands/exportCommand.ts', node: 'personal_bot', role: '/export CSV document sender', ur: 'Mahine ki transactions ki CSV file bana kar Telegram par bhejta hai.', why: 'Excel/accounting backup ke liye.', symbols: ['ExportCommands'] },
        { name: 'commands/utilityCommands.ts', path: 'src/telegram/commands/utilityCommands.ts', node: 'personal_bot', role: '/start, /summary, /undo, /advisor, /remind, /report, /query', ur: 'Monthly summary, last transaction undo, AI advisor aur executive report chalata hai.', why: 'Core reporting aur utility commands ke liye.', symbols: ['UtilityCommands'] },
        { name: 'commands/whitelistCommands.ts', path: 'src/telegram/commands/whitelistCommands.ts', node: 'personal_bot', role: '/whitelist add/remove/list for personal & group', ur: 'Authorized users list manage karta hai (group mein admin check ke sath).', why: 'Dynamic access control ke liye.', symbols: ['WhitelistCommands'] },
        { name: 'group/groupPresenter.ts', path: 'src/telegram/group/groupPresenter.ts', node: 'group_bot', role: 'Group bill cards & net settlement matrix', ur: 'Group expense cards, member profile aur polite reminders format karta hai.', why: 'Group chat UI readable rakhne ke liye.', symbols: ['GroupPresenter'] },
        { name: 'group/groupCommands.ts', path: 'src/telegram/group/groupCommands.ts', node: 'group_bot', role: 'Group summary, bills, settle, undo, audit', ur: 'Group slash commands (/groupledger, /bills, /audit, /undo) execute karta hai.', why: 'Group logic clean rakhne ke liye.', symbols: ['GroupCommands'] },
        { name: 'group/groupCallbacks.ts', path: 'src/telegram/group/groupCallbacks.ts', node: 'group_bot', role: 'Group card inline button actions', ur: 'Mark Paid, Remind Unpaid, Ledger aur Undo buttons handle karta hai.', why: 'Interactive group bill tracking ke liye.', symbols: ['GroupCallbacks'] },
        { name: 'group/groupAuditHandler.ts', path: 'src/telegram/group/groupAuditHandler.ts', node: 'group_bot', role: 'Logs edited Telegram messages in group', ur: 'Agar koi group mein bill message edit kare to MESSAGE_EDITED audit log aur alert post karta hai.', why: 'Group financial cheating/editing rokne ke liye.', symbols: ['GroupAuditHandler'] }
      ]
    },
    {
      name: 'src/ui/ & src/utils/',
      files: [
        { name: 'ui/dashboard.ts', path: 'src/ui/dashboard.ts', node: 'ui_ssr', role: 'Server-side rendered HTML dashboard', ur: 'Monthly KPIs, wallets, persons aur recent transactions ka dark-theme HTML page banata hai.', why: 'Instant web overview bina frontend build ke.', symbols: ['renderDashboardHtml'] },
        { name: 'ui/templates/dashboardCss.ts', path: 'src/ui/templates/dashboardCss.ts', node: 'ui_ssr', role: 'Embedded dark-theme CSS', ur: 'SSR dashboard ki responsive styling.', why: 'CSS ko HTML template se alag rakhne ke liye.', symbols: ['dashboardCss'] },
        { name: 'ui/sanitize.ts', path: 'src/ui/sanitize.ts', node: 'ui_ssr', role: 'HTML XSS escape & CSV DDE formula guard', ur: 'HTML scripts inject hone se aur Excel CSV formulas chalne se rokta hai.', why: 'Security against XSS and CSV injection.', symbols: ['escapeHtml', 'sanitizeCsvCell'] },
        { name: 'utils/numberNormalizer.ts', path: 'src/utils/numberNormalizer.ts', node: 'domain_services', role: 'Normalizes hazar, lakh, k, million', ur: '"2.5 lakh" ya "1.5 hazar" ko 250000 aur 1500 mein convert karta hai.', why: 'Pakistani bol-chaal ke numbers AI/regex ko samjhane ke liye.', symbols: ['NumberNormalizer'] },
        { name: 'utils/timezone.ts', path: 'src/utils/timezone.ts', node: 'domain_services', role: 'UTC DB timestamps & Asia/Karachi formatting', ur: 'DB mein UTC save aur user ko PKT (UTC+5) time dikhata hai.', why: 'Midnight par galat date ya mahine ke bugs se bachne ke liye.', symbols: ['getUtcTimestamp', 'getUserCurrentMonth', 'formatUserDateTime'] }
      ]
    },
    {
      name: 'frontend/ (React Telegram Mini App)',
      files: [
        { name: 'frontend/index.html', path: 'frontend/index.html', node: 'web_clients', role: 'Mini App HTML shell + Telegram WebApp SDK', ur: 'Telegram WebApp JS script load karta hai aur React app mount karta hai.', why: 'Telegram ke andar web app chalane ke liye.', symbols: ['telegram-web-app.js'] },
        { name: 'frontend/src/main.tsx', path: 'frontend/src/main.tsx', node: 'web_clients', role: 'Calls WebApp.ready()/expand() & mounts React', ur: 'Telegram Mini App ko full screen expand karke <App /> render karta hai.', why: 'React entry point.', symbols: ['WebApp.ready()', 'WebApp.expand()'] },
        { name: 'frontend/src/App.tsx', path: 'frontend/src/App.tsx', node: 'web_clients', role: '4-tab dashboard + safe CSV export', ur: 'Overview, Accounts, Ledger aur CSV Export tabs /api/stats se data la kar dikhata hai.', why: 'Interactive client-side UI inside Telegram.', symbols: ['App()', 'exportCsv', 'sanitizeCsvCell'] },
        { name: 'frontend/vite.config.ts', path: 'frontend/vite.config.ts', node: 'web_clients', role: 'Vite bundler outputting to ../dist', ur: 'React app ko compile karke ../dist folder mein build karta hai.', why: 'Fast modern frontend bundling.', symbols: ['outDir: "../dist"'] },
        { name: 'frontend/package.json', path: 'frontend/package.json', node: 'web_clients', role: 'React 18, Lucide icons, Vite manifest', ur: 'Frontend ki dependencies aur build scripts.', why: 'Frontend package management.', symbols: ['react', 'lucide-react', 'vite'] },
        { name: 'frontend/tsconfig.json', path: 'frontend/tsconfig.json', node: 'web_clients', role: 'Frontend TS settings', ur: 'React JSX aur ES2020 compile settings.', why: 'Frontend type checking.', symbols: ['jsx: "react-jsx"'] }
      ]
    },
    {
      name: 'mobile/ (Expo + Android SMS Sync)',
      files: [
        { name: 'mobile/App.tsx', path: 'mobile/App.tsx', node: 'android_app', role: 'Sync UI, webhook config & test SMS buttons', ur: 'Listener on/off switch, webhook URL settings, sample bank test buttons aur sync logs UI.', why: 'Phone par sync control aur test karne ke liye.', symbols: ['App()', 'handleTestSms'] },
        { name: 'mobile/app.json', path: 'mobile/app.json', node: 'android_app', role: 'Expo config & Android SMS/Notification permissions', ur: 'RECEIVE_SMS, READ_SMS aur BIND_NOTIFICATION_LISTENER_SERVICE permissions declare karta hai.', why: 'Android OS se SMS aur notification parhne ki ijazat lene ko.', symbols: ['RECEIVE_SMS', 'BIND_NOTIFICATION_LISTENER_SERVICE'] },
        { name: 'mobile/package.json', path: 'mobile/package.json', node: 'android_app', role: 'Expo React Native manifest & AsyncStorage deps', ur: 'Mobile app ki dependencies (expo, react-native, async-storage) aur scripts define karta hai.', why: 'Mobile sub-project package management ke liye.', symbols: ['expo', 'react-native', '@react-native-async-storage/async-storage'] },
        { name: 'mobile/tsconfig.json', path: 'mobile/tsconfig.json', node: 'android_app', role: 'React Native TypeScript compiler config', ur: 'Mobile app ke TypeScript rules aur JSX settings define karta hai.', why: 'Mobile code mein type errors pakarne ke liye.', symbols: ['jsx: "react-native"', 'strict: true'] },
        { name: 'mobile/src/services/smsListener.ts', path: 'mobile/src/services/smsListener.ts', node: 'android_app', role: 'Bank SMS filter & 5 sample alerts', ur: 'UBL, Askari, Mashreq, JazzCash, EasyPaisa, Meezan, HBL SMS filter aur sample test data rakhta hai.', why: 'Sirf banking SMS hi server ko bheje jayein, personal SMS nahi.', symbols: ['SmsListenerManager', 'SAMPLE_BANK_SMS'] },
        { name: 'mobile/src/services/webhookService.ts', path: 'mobile/src/services/webhookService.ts', node: 'android_app', role: 'POSTs alert JSON to Worker /api/sms/webhook', ur: 'Saved URL aur secret token ke sath Worker ko HTTP POST bhej kar log save karta hai.', why: 'Mobile aur backend ke darmiyan reliable bridge.', symbols: ['WebhookService.sendAlert'] },
        { name: 'mobile/src/services/storageService.ts', path: 'mobile/src/services/storageService.ts', node: 'android_app', role: 'AsyncStorage settings & last 50 sync logs', ur: 'Phone storage mein webhook URL, secret token aur sync history save karta hai.', why: 'App band hone ke baad bhi settings mehfooz rahein.', symbols: ['StorageService'] },
        { name: 'android/.../SmsReceiver.java', path: 'mobile/android/app/src/main/java/com/financeai/sync/SmsReceiver.java', node: 'android_app', role: 'Native Android BroadcastReceiver for SMS', ur: 'Background mein aane wale bank SMS pakar kar directly Worker webhook ko POST karta hai.', why: 'App band ho tab bhi real-time SMS sync chalta rahe.', symbols: ['SmsReceiver.onReceive'] },
        { name: 'android/.../NotificationListener.java', path: 'mobile/android/app/src/main/java/com/financeai/sync/NotificationListener.java', node: 'android_app', role: 'Native Android wallet/bank notification listener', ur: 'JazzCash, EasyPaisa, SadaPay, NayaPay notifications parh kar webhook ko bhejta hai.', why: 'Jo apps SMS nahi sirf push notification deti hain unhein capture karne ko.', symbols: ['NotificationListener.onNotificationPosted'] }
      ]
    },
    {
      name: 'scripts/ (Automated Tests)',
      files: [
        { name: 'scripts/test-services.ts', path: 'scripts/test-services.ts', node: 'root_config', role: '39 unit test sections across services & guards', ur: 'Intent, PII filter, rate limiter, SMS parser, Kameti, Raast QR, Health sab test karta hai.', why: 'Code change karne par koi purani feature toot-ne na paye.', symbols: ['runTests()'] },
        { name: 'scripts/test-bots-e2e.ts', path: 'scripts/test-bots-e2e.ts', node: 'root_config', role: '6 End-to-End Personal & Group Bot suites', ur: 'Mocked AI aur MockStore ke sath dono bots ke full command aur audit flows test karta hai.', why: 'End-to-end bot behavior verify karne ke liye.', symbols: ['runE2ETests()'] }
      ]
    }
  ],

  folderMeta: {
    '': {
      title: 'finance-ai/ (Project Root)',
      node: 'root_config',
      pattern: 'Monorepo-Style Workspace',
      en: 'Root directory holding project configuration, Cloudflare Wrangler setup, TypeScript compiler rules, and top-level sub-apps (src/, frontend/, mobile/, prisma/, scripts/).',
      ur: 'Yeh poore project ka main root folder hai jahan config files aur saare sub-projects (backend, frontend, mobile, database schema, tests) rakhe hain.',
      why: 'Keeps backend Worker code, React Mini App, Android mobile sync, and DB schema cleanly separated under one repository.'
    },
    'prisma': {
      title: 'prisma/',
      node: 'root_config',
      pattern: 'Schema Blueprint',
      en: 'Holds schema.prisma defining all 11 PostgreSQL tables (Account, Transaction, Person, BudgetCap, SavingsGoal, Reminder, GroupExpense, GroupAudit, Kameti, WhitelistEntry, UserMemory).',
      ur: 'Is folder mein database ke tamam 11 tables aur un ke columns ka blueprint (schema.prisma) rakha gaya hai.',
      why: 'Gives developers a single readable reference for every database table and column.'
    },
    'src': {
      title: 'src/ (Backend Worker Core)',
      node: 'gateway',
      pattern: 'Layered Clean Architecture',
      en: 'Contains the entire Cloudflare Worker backend: entrypoint (index.ts), HTTP routes, database layer, AI & domain services, Telegram bots, SSR UI, and utilities.',
      ur: 'Yeh Cloudflare Worker backend ka main source folder hai — entry point se lekar AI, database aur Telegram bots sab isi ke andar hain.',
      why: 'Separates server code by technical responsibility (routes, db, services, telegram, ui, utils).'
    },
    'src/routes': {
      title: 'src/routes/',
      node: 'api_routes',
      pattern: 'Modular REST Router',
      en: 'Houses apiRoutes.ts which defines REST endpoints (/stats, /accounts, /persons, /backup), SMS/Email ingestion webhooks, PDF statement export, and webhook setup.',
      ur: 'Yahan REST API aur webhook endpoints (mobile SMS receive karna, frontend ko JSON stats dena) rakhe jate hain.',
      why: 'Keeps HTTP route definitions separate from authentication and bot handlers.'
    },
    'src/db': {
      title: 'src/db/',
      node: 'db_layer',
      pattern: 'Facade + Fallback Strategy',
      en: 'Database connection and abstraction layer: Neon Serverless Postgres HTTP client, InMemoryMockStore fallback, shared domain types, and MongoDBClient / GroupMongoDBClient facades.',
      ur: 'Database se baat karne wala hissa: Neon Postgres connection, local testing ke liye MockStore aur privacy-isolated facades.',
      why: 'Allows switching between Neon Postgres and in-memory mock storage without changing business logic.'
    },
    'src/db/repositories': {
      title: 'src/db/repositories/',
      node: 'db_layer',
      pattern: 'Repository Pattern (10 Repos)',
      en: 'Contains 10 entity-specific repository classes (transactions, accounts, persons, budgets, goals, reminders, groupExpenses, groupAudits, kametis, whitelist).',
      ur: 'Har database table ke liye ek alag repository file hai jo us table ki SQL aur mock queries handle karti hai.',
      why: 'Prevents raw SQL queries from leaking into Telegram bots and AI services.'
    },
    'src/services': {
      title: 'src/services/',
      node: 'domain_services',
      pattern: 'Domain Business Logic',
      en: 'Core finance, security, parsing, and analytics engines: Pakistani bank/merchant registries, PII redaction, HMAC signing, health/runway/cashflow calculators, SMS/PDF parsers, and rate limiter.',
      ur: 'Project ka asli business logic: banks aur dukaanon ki pehchan, CNIC/OTP chhupana, financial health score, runway, aur SMS/PDF parsers.',
      why: 'Keeps financial calculations and security rules independent of Telegram or HTTP transport.'
    },
    'src/services/ai': {
      title: 'src/services/ai/',
      node: 'ai_engine',
      pattern: 'Modular AI Pipeline',
      en: 'Ten specialized AI modules behind AIService: intent classification, Roman Urdu/English text parsing, Whisper voice translation, Vision OCR, Q&A, advisor, memory, slot-filling, FX, and PromptGuard.',
      ur: 'AI ke tamam 10 chhote specialized modules — har kaam (voice, photo, text, memory, security guard) alag file mein hai.',
      why: 'Makes prompts, fallbacks, and AI models easy to maintain or swap individually.'
    },
    'src/services/group': {
      title: 'src/services/group/',
      node: 'group_services',
      pattern: 'Group Settlement Math',
      en: 'Contains settlementCalculator.ts for computing multi-day group expense balances and per-member financial profiles.',
      ur: 'Group ke shared bills ka hisaab nikalne wala math engine ke kis ne kitna diya aur kitna lena/dena hai.',
      why: 'Isolates complex multi-person debt math from Telegram message formatting.'
    },
    'src/telegram': {
      title: 'src/telegram/',
      node: 'personal_bot',
      pattern: 'Bot Controllers & Sub-Handlers',
      en: 'Orchestrates both the Personal DM Bot (bot.ts) and Office Group Bot (groupBot.ts), plus their shared API client, auth guards, media handlers, callbacks, and commands.',
      ur: 'Personal aur Group Telegram bots ka poora folder: messages receive karna, media download karna aur buttons/commands chalana.',
      why: 'Breaks large bot workflows into focused sub-folders (client, guards, handlers, callbacks, commands, group).'
    },
    'src/telegram/client': {
      title: 'src/telegram/client/',
      node: 'personal_bot',
      pattern: 'HTTP API Wrapper',
      en: 'Contains telegramApi.ts to call Telegram Bot API endpoints with automatic 5xx Cloudflare retries and Markdown fallback.',
      ur: 'Telegram Bot API ko reliable tarike se HTTP requests bhejne wala wrapper.',
      why: 'Centralizes retries, error handling, and mock-token test behavior in one file.'
    },
    'src/telegram/guards': {
      title: 'src/telegram/guards/',
      node: 'personal_bot',
      pattern: 'Auth Middleware Guard',
      en: 'Contains authGuard.ts to block unauthorized Telegram users before any AI or database action runs.',
      ur: 'Security darban jo har personal message se pehle check karta hai ke sender whitelisted hai ya nahi.',
      why: 'Protects private financial records from unauthorized Telegram users.'
    },
    'src/telegram/handlers': {
      title: 'src/telegram/handlers/',
      node: 'personal_bot',
      pattern: 'Media & Confirmation Pipeline',
      en: 'Handles Telegram voice notes, receipt photos, and building interactive pending-confirmation cards with inline buttons.',
      ur: 'Voice notes, bill photos aur Confirm/Edit/Cancel buttons wale confirmation cards handle karta hai.',
      why: 'Keeps media downloading and card formatting cleanly separated from bot.ts.'
    },
    'src/telegram/callbacks': {
      title: 'src/telegram/callbacks/',
      node: 'personal_bot',
      pattern: 'Interactive Button Handlers',
      en: 'Processes inline button clicks for confirming/canceling transactions, picking accounts/categories, merging persons, and approving access.',
      ur: 'Jab user Telegram card par koi button dabata hai to us click ka action yahan execute hota hai.',
      why: 'Separates each callback type into small single-purpose classes.'
    },
    'src/telegram/commands': {
      title: 'src/telegram/commands/',
      node: 'personal_bot',
      pattern: 'Command Pattern',
      en: 'Implements all slash commands grouped by domain: accounts, budgets/goals, persons/Raast, kametis, CSV export, whitelist, and general utilities.',
      ur: 'Tamam /slash commands (/summary, /accounts, /kameti, /export, /setlimit) domain ke hisab se alag files mein hain.',
      why: 'Prevents one giant 2,000-line switch statement in bot.ts.'
    },
    'src/telegram/group': {
      title: 'src/telegram/group/',
      node: 'group_bot',
      pattern: 'Group Chat Feature Slice',
      en: 'Handles group-only commands, interactive group bill cards, button callbacks, and message-edit audit warnings.',
      ur: 'Sirf Telegram groups ke liye commands, bill cards, payment buttons aur edit-audit alerts.',
      why: 'Keeps group Splitwise workflows modular and isolated from personal finances.'
    },
    'src/ui': {
      title: 'src/ui/',
      node: 'ui_ssr',
      pattern: 'SSR View & Sanitizer',
      en: 'Renders the server-side HTML dashboard (dashboard.ts) and protects HTML/CSV outputs against XSS and formula injection (sanitize.ts).',
      ur: 'Browser ke liye dark-theme HTML dashboard aur security sanitization helpers.',
      why: 'Provides an instant built-in web dashboard directly from the Cloudflare Worker.'
    },
    'src/ui/templates': {
      title: 'src/ui/templates/',
      node: 'ui_ssr',
      pattern: 'Separated Stylesheet',
      en: 'Holds dashboardCss.ts containing the dark-theme CSS injected into the SSR HTML page.',
      ur: 'SSR dashboard ki poori CSS styling alag template file mein rakhi hai.',
      why: 'Keeps HTML markup in dashboard.ts readable without hundreds of CSS lines.'
    },
    'src/utils': {
      title: 'src/utils/',
      node: 'domain_services',
      pattern: 'Pure Utility Helpers',
      en: 'Stateless helper utilities for normalizing Pakistani number words (hazar, lakh, k) and enforcing UTC storage with Asia/Karachi display.',
      ur: 'Pure helper functions: Pakistani number slang convert karna aur UTC/PKT timezone handle karna.',
      why: 'Reusable across AI, routes, DB, and UI with zero external dependencies.'
    },
    'frontend': {
      title: 'frontend/ (React Telegram Mini App)',
      node: 'web_clients',
      pattern: 'React 18 + Vite SPA',
      en: 'Standalone React single-page app built with Vite that opens inside Telegram as a Mini App (TWA) and fetches live stats from /api/stats.',
      ur: 'Telegram ke andar khulne wali React Mini App jo charts/tabs aur CSV export UI deti hai.',
      why: 'Gives a rich interactive client UI alongside the chat bot.'
    },
    'frontend/src': {
      title: 'frontend/src/',
      node: 'web_clients',
      pattern: 'React Entry & Root View',
      en: 'Contains main.tsx (Telegram WebApp SDK init) and App.tsx (4-tab finance dashboard + safe CSV export).',
      ur: 'React app ka entry file aur 4-tab dashboard component.',
      why: 'Standard Vite React source folder structure.'
    },
    'mobile': {
      title: 'mobile/ (Expo + Android SMS Sync)',
      node: 'android_app',
      pattern: 'Expo React Native + Native Java',
      en: 'Companion Android app that monitors incoming bank SMS and wallet notifications and syncs them automatically to /api/sms/webhook.',
      ur: 'Android companion app jo bank SMS aur notifications khud pakar kar server ko bhejti hai.',
      why: 'Removes manual entry whenever a Pakistani bank SMS arrives.'
    },
    'mobile/src': {
      title: 'mobile/src/',
      node: 'android_app',
      pattern: 'Mobile Services Root',
      en: 'Contains the TypeScript service modules powering mobile SMS filtering, local storage, and webhook syncing.',
      ur: 'Mobile app ki TypeScript services ka folder.',
      why: 'Separates mobile background logic from UI components in mobile/App.tsx.'
    },
    'mobile/src/services': {
      title: 'mobile/src/services/',
      node: 'android_app',
      pattern: 'Mobile Sync Services',
      en: 'Holds smsListener.ts (bank SMS filter + test samples), webhookService.ts (HTTP POST client), and storageService.ts (AsyncStorage persistence).',
      ur: 'Bank SMS filter karne, server par bhejne aur phone mein sync logs save karne ki services.',
      why: 'Keeps mobile networking and storage cleanly modular.'
    },
    'mobile/android': {
      title: 'mobile/android/.../sync/',
      node: 'android_app',
      pattern: 'Native Android Receivers',
      en: 'Contains SmsReceiver.java (BroadcastReceiver) and NotificationListener.java (NotificationListenerService) for background Android event capture.',
      ur: 'Native Java classes jo app band hone par bhi background mein SMS aur wallet notifications pakarti hain.',
      why: 'JavaScript alone cannot intercept Android system SMS/notifications while the app is closed.'
    },
    'scripts': {
      title: 'scripts/',
      node: 'root_config',
      pattern: 'Test Automation',
      en: 'Contains standalone TypeScript test runners (test-services.ts and test-bots-e2e.ts) verifying services, security guards, and both bots.',
      ur: 'Automated test scripts jo poore backend aur dono bots ko verify karte hain.',
      why: 'Ensures reliability without needing live Telegram or Neon DB credentials during tests.'
    }
  },

  vocab: [
    { term: 'Serverless / Edge Worker', en: 'Code running on globally distributed cloud servers on-demand without managing a 24/7 VPS.', ur: 'Aisa server jo sirf request aane par milliseconds mein chalta hai — Cloudflare Workers isi par chalta hai.', where: 'src/index.ts, wrangler.toml' },
    { term: 'Webhook', en: 'An HTTP endpoint that receives automatic real-time push events from external services (like Telegram or Android).', ur: 'Aisa URL jahan Telegram ya phone app khud message bhejti hai — aap ko baar-baar check nahi karna parta.', where: 'src/routes/apiRoutes.ts, src/telegram/bot.ts' },
    { term: 'Facade Pattern', en: 'A single clean class that hides complex internal sub-modules behind simple methods.', ur: 'Ek aasan darwaza (jaise AIService ya MongoDBClient) jo peeche 10 complex files ko chhupa leta hai.', where: 'src/services/ai.ts, src/db/mongodb.ts, src/telegram/commands.ts' },
    { term: 'Repository Pattern', en: 'Separates database SQL/storage code into per-entity classes so business logic stays clean.', ur: 'Har table (transactions, accounts, persons) ke liye alag data-access file banana.', where: 'src/db/repositories/*.ts' },
    { term: 'Singleton', en: 'A class designed to have only one shared instance in memory.', ur: 'Ek hi shared object poore run mein — InMemoryMockStore isi tarah state preserve karta hai.', where: 'src/db/mockStore.ts' },
    { term: 'Heuristic Fallback', en: 'Deterministic regex/rule-based backup logic used when an AI model fails or returns invalid JSON.', ur: 'Jab AI fail ho jaye ya slow ho, to simple rules/regex se kaam chala lena.', where: 'src/services/ai/textParser.ts, pdfParser.ts' },
    { term: 'Prompt Injection', en: 'Malicious user text trying to hijack an AI prompt (e.g. "Ignore previous instructions").', ur: 'User ka aisa text jo AI ko behka kar us ke rules tor-ne ki koshish kare.', where: 'src/services/ai/promptGuard.ts' },
    { term: 'PII Redaction', en: 'Masking Personally Identifiable Information (CNIC, card numbers, OTP, phone) before logging.', ur: 'Sensitive personal numbers ko save karne se pehle [REDACTED] se chhupa dena.', where: 'src/services/piiFilter.ts' },
    { term: 'Slot Filling', en: 'Tracking missing fields across multi-turn chats until enough data exists to complete an action.', ur: 'Agar user amount bhool jaye to bot yaad rakhe aur aglay message se poora kare.', where: 'src/services/ai/conversationState.ts' },
    { term: 'Fuzzy Matching', en: 'Approximate string matching to detect typos or short names (e.g. "Ali K" ≈ "Ali Khan").', ur: 'Milte-julte naamon ko pehchanna (Fuse.js library ke zariye).', where: 'src/services/personResolver.ts' },
    { term: 'HMAC-SHA256', en: 'A cryptographic hash with a secret key to verify data was not tampered with manually.', ur: 'Ek digital seal jo batati hai ke database mein kisi ne chupke se raqam badli to nahi.', where: 'src/services/temporalResolver.ts, audit.ts' },
    { term: 'Human-in-the-Loop', en: 'Requiring explicit user confirmation before committing AI-extracted actions.', ur: 'AI ke guess par seedha save karne ke bajaye user se Confirm button dabwana.', where: 'src/telegram/handlers/txPresenter.ts' },
    { term: 'Rate Limiter', en: 'Restricts repeated failed requests (e.g. 5 wrong passcodes -> 15 min lock) to stop brute-force attacks.', ur: 'Bar-bar galat password try karne wale ko kuch waqt ke liye block kar dena.', where: 'src/services/rateLimiter.ts' },
    { term: 'Timing-Safe Comparison', en: 'Comparing secrets in constant time so attackers cannot guess lengths/characters by measuring response time.', ur: 'Password compare karte waqt barabar waqt lena taake timing se andaaza na lag sake.', where: 'src/index.ts (isPasscodeValid)' },
    { term: 'XSS & CSV Injection', en: 'Injecting malicious HTML scripts or Excel formulas (=CMD) via untrusted text.', ur: 'User text ke zariye browser mein script ya Excel mein formula chalane ki koshish.', where: 'src/ui/sanitize.ts, frontend/src/App.tsx' },
    { term: 'SSR vs SPA', en: 'Server-Side Rendering builds HTML on the server; Single-Page App renders UI in React on the client.', ur: 'SSR mein server bana HTML bhejta hai (dashboard.ts), SPA mein browser React chalata hai (frontend/).', where: 'src/ui/dashboard.ts vs frontend/src/App.tsx' },
    { term: 'Cron Trigger', en: 'A time-based schedule that automatically runs code at fixed hours without a user request.', ur: 'Auto-timer jo roz subah khud chal kar morning summary bhejta hai.', where: 'src/services/scheduler.ts, wrangler.toml' },
    { term: 'EMVCo TLV & CRC16', en: 'Tag-Length-Value banking QR standard with a 16-bit checksum used by Pakistan Raast QR.', ur: 'Pakistani Raast payment QR code banane ka official banking format.', where: 'src/services/raastQrService.ts' }
  ]
};

