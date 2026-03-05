export type Lang = "ar" | "en";

export const translations = {
  // Common
  usersOnline: { ar: "المستخدمين أونلاين", en: "Users Online" },
  version: { ar: "الإصدار v7.2.3", en: "Version v7.2.3" },
  wolfBet: { ar: "WOLF BET 🐺", en: "WOLF BET 🐺" },
  footer: { ar: "🍎 WOLF BET – 2026 v7.2.3", en: "🍎 WOLF BET – 2026 v7.2.3" },
  depositError: { ar: "الرجاء التأكد من الإيداع في حسابك وإعادة المحاولة بعد 5 دقائق من وصول الأموال في حسابك", en: "Please confirm the deposit in your account and try again after 5 minutes of the funds arriving in your account" },

  // Splash
  loading: { ar: "جاري التحميل...", en: "Loading..." },

  // Register Page
  registerVideoAlt: { ar: "فيديو تعليمي", en: "Tutorial video" },
  registerInstructions: {
    ar: "يرجى التأكد من قراءة Apple of Fortune! مرحبًا بك في برنامج توقعات لعبة. التعليمات بعناية لضمان عمل البرنامج بسلاسة وكفاءة عالية.",
    en: "Please make sure to read the instructions carefully for the Apple of Fortune prediction program to work smoothly and efficiently.",
  },
  registerUseLinks: {
    ar: "لإكمال التسجيل، يُرجى استخدام أحد الروابط المتاحة أدناه 👇",
    en: "To complete registration, please use one of the links below 👇",
  },
  registerDeposit: {
    ar: "بعد التسجيل، يُرجى إيداع 10$ لتفعيل السكريبت والتأكد من تشغيله بكفاءة ودون أي أخطاء.",
    en: "After registration, please deposit $10 to activate the script and ensure it runs efficiently without errors.",
  },
  promoCode: { ar: "Promo code", en: "Promo code" },
  copied: { ar: "تم النسخ ✓", en: "Copied ✓" },
  next: { ar: "التالي", en: "Next" },
  verifyTitle: { ar: "التحقق من التسجيل", en: "Verify Registration" },
  verifyQuestion: { ar: "هل قمت بالتسجيل عبر أحد الروابط؟", en: "Did you register through one of the links?" },
  verifyNote: {
    ar: "يجب أن تكون قد سجلت عبر أحد روابط المنصات أعلاه للمتابعة",
    en: "You must have registered through one of the platform links above to continue",
  },
  yes: { ar: "نعم", en: "Yes" },
  no: { ar: "لا", en: "No" },

  // Login Page
  enterAccountId: { ar: "أدخل ID حسابك", en: "Enter your Account ID" },
  startGame: { ar: "بدء اللعبة 🎰", en: "Start Game 🎰" },
  verifying: { ar: "جاري التحقق...", en: "Verifying..." },
  attemptsNote: { ar: "ملاحظة: كل مستخدم لديه 10 محاولات يومياً", en: "Note: Each user has 10 daily attempts" },
  noAccount: { ar: "ليس لديك حساب؟ سجل الآن", en: "Don't have an account? Register now" },
  errorTitle: { ar: "⚠️ تحذير", en: "⚠️ Warning" },
  errorDefault: {
    ar: "برجاء التاكد من تسجيل حساب جديد من خلال الروبط وإعادة المحاول",
    en: "Please make sure to register a new account through the links and try again",
  },
  connectionError: { ar: "حدث خطأ في الاتصال. يرجى المحاولة مرة أخرى.", en: "Connection error. Please try again." },
  ok: { ar: "حسناً", en: "OK" },
  connectingTo: { ar: "جاري الاتصال بسيرفر", en: "Connecting to server" },
  pleaseWait: { ar: "يرجى الانتظار", en: "Please wait" },

  // Promo Code Modal
  activatePlatform: { ar: "تفعيل المنصة", en: "Activate Platform" },
  yourPromoCode: { ar: "البروموكود الخاص بك", en: "Your Promo Code" },
  promoCodeLabel: { ar: "البروموكود", en: "Promo Code" },
  linkPromo: {
    ar: "استخدم البروموكود WOLF17 للحصول على مكافأة إضافية",
    en: "Use promo code WOLF17 to get an extra bonus",
  },
  depositNote: {
    ar: "تأكد من الإيداع 10$ لظهور حسابك في سيرفر السكربت",
    en: "Make sure to deposit $10 for your account to appear in the script server",
  },
  registeredWithPromo: { ar: "تأكيد التسجيل من خلال الروابط", en: "Confirm registration via links" },
  notRegisteredWithPromo: { ar: "⚠️ برجاء عدم استخدام حسابات قديمة", en: "⚠️ Do not use old accounts" },

  // Game Page
  appleOfFortune: { ar: "🍎 Apple Of Fortune", en: "🍎 Apple Of Fortune" },
  gameSubtitle: { ar: "توقعات اللعبة - اضغط Start لسحب التوقع", en: "Game predictions - Press Start to draw prediction" },
  attemptsLabel: { ar: "المحاولات", en: "Attempts" },
  drawing: { ar: "⏳ جاري سحب التوقع...", en: "⏳ Drawing prediction..." },
  drawSuccess: { ar: "✅ تم سحب التوقع بنجاح", en: "✅ Prediction drawn successfully" },
  generationDone: { ar: "تم التوليد", en: "Generation Complete" },
  generationSuccess: { ar: "تم سحب التوقعات من السيرفر بنجاح!", en: "Predictions drawn from server successfully!" },
  remainingAttempts: { ar: "المحاولات المتبقية", en: "Remaining attempts" },
  start: { ar: "Start", en: "Start" },
  reset: { ar: "اعادة", en: "Reset" },
  safe: { ar: "آمن", en: "Safe" },
  danger: { ar: "خطر", en: "Danger" },
  recommended: { ar: "موصى بها", en: "Recommended" },
  highWinRate: { ar: "نسبة فوز أعلى", en: "Higher Win Rate" },
  depositAgent: { ar: "وكيل الشحن 💰", en: "Deposit Agent 💰" },
} as const;

export type TranslationKey = keyof typeof translations;

export const t = (key: TranslationKey, lang: Lang): string => {
  return translations[key][lang];
};
