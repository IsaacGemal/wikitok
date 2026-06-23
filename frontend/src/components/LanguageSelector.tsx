import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Check } from "lucide-react";
import { LANGUAGES } from "../languages";
import { useLocalization } from "../hooks/useLocalization";

export function LanguageSelector() {
  const [showDropdown, setShowDropdown] = useState(false);
  const { currentLanguage, setLanguage } = useLocalization();
  const dropdownRef = useRef<HTMLDivElement>(null);

  const handleClickOutside = (event: MouseEvent) => {
    if (
      dropdownRef.current &&
      !dropdownRef.current.contains(event.target as Node)
    ) {
      setShowDropdown(false);
    }
  };

  useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const sortedLanguages = [...LANGUAGES].sort((a, b) =>
    a.name.localeCompare(b.name)
  );

  return (
    <div className="relative inline-flex items-center" ref={dropdownRef}>
      <button
        onClick={() => setShowDropdown((prev) => !prev)}
        className="flex items-center justify-center h-9 w-9 rounded-full text-white/80 hover:text-white hover:bg-white/10 transition-colors"
        aria-label="Select language"
        title="Language"
      >
        <img
          className="w-[18px] h-[18px] rounded-full object-cover ring-1 ring-white/20"
          src={currentLanguage.flag}
          alt={currentLanguage.name}
        />
      </button>

      {showDropdown && (
        <>
          {/* Backdrop: dim + blur the feed behind, matching the modals.
              Portaled to body so the nav's backdrop-filter doesn't clip it. */}
          {createPortal(
            <div
              className="fixed inset-0 z-30 bg-black/70 backdrop-blur-sm animate-fade-in"
              onClick={() => setShowDropdown(false)}
            />,
            document.body
          )}
          <div className="absolute right-0 top-full mt-2 z-50 w-52 max-h-[60vh] overflow-y-auto hide-scroll rounded-2xl ring-1 ring-white/10 border-t border-white/15 bg-zinc-900/70 backdrop-blur-2xl p-1.5 shadow-2xl shadow-black/60 animate-scale-in origin-top-right">
          {sortedLanguages.map((language) => {
            const active = language.id === currentLanguage.id;
            return (
              <button
                key={language.id}
                onClick={() => setLanguage(language.id)}
                className={`w-full flex items-center gap-3 px-2.5 py-2 rounded-xl text-left transition-colors ${active ? "bg-white/10" : "hover:bg-white/5"
                  }`}
              >
                <img
                  className="w-5 h-5 rounded-full object-cover ring-1 ring-white/10 shrink-0"
                  src={language.flag}
                  alt={language.name}
                />
                <span className="text-sm text-white/90 truncate flex-1">
                  {language.name}
                </span>
                {active && <Check className="w-4 h-4 text-white shrink-0" />}
              </button>
            );
          })}
          </div>
        </>
      )}
    </div>
  );
}
