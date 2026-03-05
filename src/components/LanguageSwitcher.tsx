import { useLanguage } from "@/i18n/LanguageContext";

const LanguageSwitcher = () => {
  const { lang, setLang } = useLanguage();

  return (
    <button
      onClick={() => setLang(lang === "ar" ? "en" : "ar")}
      className="border border-primary rounded-md px-3 py-1 text-sm font-cairo text-primary hover:bg-primary hover:text-primary-foreground transition-all duration-300"
    >
      {lang === "ar" ? "EN" : "عربي"}
    </button>
  );
};

export default LanguageSwitcher;
