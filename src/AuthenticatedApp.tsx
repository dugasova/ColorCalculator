import { useState, useEffect, lazy, Suspense } from "react";
import { useTranslation } from "react-i18next";
import { Routes, Route, useNavigate, useLocation } from "react-router-dom";
import { signOut, type User } from "firebase/auth";
import { auth } from "./firebase";
import { usePalette } from "./palette";
import FormulaCalculator from "./components/FormulaCalculator/FormulaCalculator";
import { Nav, type AppView } from "./components/Nav/Nav";
import { BottomNav } from "./components/Nav/BottomNav";
import { SideNav } from "./components/Nav/SideNav";
import { SectionSearch } from "./components/Nav/SectionSearch";
import { NAV_GROUP } from "./components/Nav/navItems";
import {
  buildRepeatFormulaRequest,
  buildRepeatSessionRequest,
  type FormulaHistoryEntry,
  type RepeatFormulaRequest,
  type RepeatSessionRequest,
} from "./history";
import type { FavoriteFormulaRecipe } from "./favoriteFormulas";
import { comparedFormulaFromHistory, type ComparedFormula } from "./components/FormulaCalculator/formulaComparison";
import { comparedSessionFromHistory, type ComparedSession } from "./components/ComplexColoring/sessionComparison";
import { trackEvent } from "./productAnalytics";
import { LanguageSwitcher } from "./components/LanguageSwitcher/LanguageSwitcher";
import { ThemeSwitcher } from "./components/ThemeSwitcher/ThemeSwitcher";
import { AccountMenu } from "./components/AccountMenu/AccountMenu";
import { useNativeBackButton } from "./nativeBackButton";
import { useOnlineStatus } from "./useOnlineStatus";

const HistoryView = lazy(() => import("./components/History/HistoryView").then(m => ({ default: m.HistoryView })));
const ColorCorrectionCalculator = lazy(() =>
  import("./components/ColorCorrection/ColorCorrectionCalculator").then(m => ({
    default: m.ColorCorrectionCalculator,
  })),
);
const BleachCalculator = lazy(() =>
  import("./components/Bleach/BleachCalculator").then(m => ({ default: m.BleachCalculator })),
);
const ComplexColoringCalculator = lazy(() => import("./components/ComplexColoring/ComplexColoringCalculator"));
const PrePigmentationCalculator = lazy(() =>
  import("./components/PrePigmentation/PrePigmentationCalculator").then(m => ({
    default: m.PrePigmentationCalculator,
  })),
);
const AnalyticsView = lazy(() =>
  import("./components/Analytics/AnalyticsView").then(m => ({ default: m.AnalyticsView })),
);
const PaletteAdminView = lazy(() =>
  import("./components/PaletteAdmin/PaletteAdminView").then(m => ({ default: m.PaletteAdminView })),
);
const OrderListView = lazy(() =>
  import("./components/OrderList/OrderListView").then(m => ({ default: m.OrderListView })),
);
const TeamView = lazy(() => import("./components/Team/TeamView").then(m => ({ default: m.TeamView })));
const ChangePasswordModal = lazy(() =>
  import("./components/Account/ChangePasswordModal").then(m => ({ default: m.ChangePasswordModal })),
);
const ReferenceIndexPage = lazy(() =>
  import("./components/Reference/ReferenceIndexPage").then(m => ({ default: m.ReferenceIndexPage })),
);
const BrandCheatSheetPage = lazy(() =>
  import("./components/BrandNotes/BrandCheatSheetPage").then(m => ({ default: m.BrandCheatSheetPage })),
);
const GuideCheatSheetPage = lazy(() =>
  import("./components/Guides/GuideCheatSheetPage").then(m => ({ default: m.GuideCheatSheetPage })),
);
const FavoritesPage = lazy(() =>
  import("./components/FormulaCalculator/FavoritesPage").then(m => ({ default: m.FavoritesPage })),
);

export function AuthenticatedApp({ user, isAdmin }: { user: User; isAdmin: boolean }) {
  const { t } = useTranslation();
  const brands = usePalette();
  const isOnline = useOnlineStatus();
  const navigate = useNavigate();
  const location = useLocation();
  const [view, setView] = useState<AppView>("calculator");
  const [repeatRequest, setRepeatRequest] = useState<RepeatFormulaRequest | null>(null);
  const [repeatSessionRequest, setRepeatSessionRequest] = useState<RepeatSessionRequest | null>(null);
  const [favoriteRequest, setFavoriteRequest] = useState<FavoriteFormulaRecipe | null>(null);
  // Bumped after a formula/session save finishes showing its "Saved!" confirmation --
  // passed as `key` to whichever calculator is mounted below, forcing React to unmount
  // and remount it from scratch (brand/shade/level state, session-panel client fields,
  // everything) instead of leaving the just-saved client's values in place.
  const [formResetKey, setFormResetKey] = useState(0);
  // Formula A of the calculator's comparison: kept here, above the calculator, so it
  // survives switching screens and the calculator's reset after a save.
  const [pinnedFormula, setPinnedFormula] = useState<ComparedFormula | null>(null);
  // The saved visit formula B was repeated from (History's Compare), so B shows its date.
  const [comparedVisit, setComparedVisit] = useState<ComparedFormula | null>(null);
  // The same pair for Complex Coloring: session A and the saved visit B was repeated from.
  const [pinnedSession, setPinnedSession] = useState<ComparedSession | null>(null);
  const [comparedSessionVisit, setComparedSessionVisit] = useState<ComparedSession | null>(null);
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  // The brand cheat sheets and technique guides (ReferenceIndexPage, BrandCheatSheetPage,
  // GuideCheatSheetPage) are real routes, not part of the `view` state switch below --
  // derives Nav's active tab from the URL instead, so a directly-typed bookmark URL
  // (e.g. /loreal or /guides/resistant-gray) highlights the "Reference" tab too, not
  // whatever `view` happened to default to. Every non-"/" pathname belongs to this one
  // combined reference tab -- there's no other route-backed (as opposed to `view`-state)
  // screen in the app.
  const activeView: AppView = location.pathname === "/" ? view : "reference";

  useEffect(() => {
    trackEvent("screen_view", { firebase_screen: activeView, firebase_screen_class: activeView });
  }, [activeView]);

  // One step of Android back-button/swipe navigation: leave a brand cheat-sheet route,
  // else return from a non-calculator tab to the calculator, else (already home) hand
  // back `false` so useNativeBackButton lets the app actually exit. See nativeBackButton.ts.
  useNativeBackButton(() => {
    if (location.pathname !== "/") {
      navigate("/");
      return true;
    }
    if (view !== "calculator") {
      setView("calculator");
      return true;
    }
    return false;
  });

  const goHome = () => {
    navigate("/");
    setView("calculator");
  };

  const handleViewChange = (next: AppView) => {
    if (next === "reference") {
      navigate("/reference");
      return;
    }
    navigate("/");
    setView(next);
  };

  const handleRepeat = (entry: FormulaHistoryEntry) => {
    const request = buildRepeatFormulaRequest(entry, brands);
    if (request !== null) {
      setRepeatRequest(request);
      navigate("/");
      setView("calculator");
      trackEvent("formula_repeated", { kind: "single" });
      return;
    }
    const sessionRequest = buildRepeatSessionRequest(entry, brands);
    if (sessionRequest === null) return;
    setRepeatSessionRequest(sessionRequest);
    navigate("/");
    setView("complex");
    trackEvent("formula_repeated", { kind: "session" });
  };

  // With no comparison on, the visit becomes A, and repeating it into the calculator makes
  // the same formula B, which the colorist then changes (more gray, another shade...).
  // With A already pinned, the visit is repeated as B instead: two visits side by side.
  // A multi-step visit does the same in Complex Coloring, against session A.
  const handleCompare = (entry: FormulaHistoryEntry) => {
    const visit = comparedFormulaFromHistory(entry, brands);
    const request = buildRepeatFormulaRequest(entry, brands);
    if (visit === null || request === null) {
      const sessionVisit = comparedSessionFromHistory(entry, brands);
      const sessionRequest = buildRepeatSessionRequest(entry, brands);
      if (sessionVisit === null || sessionRequest === null) return;
      const sessionAsB = pinnedSession !== null;
      if (!sessionAsB) setPinnedSession(sessionVisit);
      setComparedSessionVisit(sessionVisit);
      setRepeatSessionRequest(sessionRequest);
      navigate("/");
      setView("complex");
      trackEvent("formula_compared", { source: sessionAsB ? "history_session_b" : "history_session" });
      return;
    }
    const asB = pinnedFormula !== null;
    if (!asB) setPinnedFormula(visit);
    setComparedVisit(visit);
    setRepeatRequest(request);
    navigate("/");
    setView("calculator");
    trackEvent("formula_compared", { source: asB ? "history_b" : "history" });
  };

  const handlePinnedFormulaChange = (formula: ComparedFormula | null) => {
    setPinnedFormula(formula);
    if (formula === null) setComparedVisit(null);
  };

  const handlePinnedSessionChange = (session: ComparedSession | null) => {
    setPinnedSession(session);
    if (session === null) setComparedSessionVisit(null);
  };

  // Mirrors handleRepeat above: FavoritesPage only picks which recipe, the actual
  // insertion into the live calculator form happens back on "/" (see
  // FormulaCalculator's favoriteRequest prop + useFormulaCalculatorState's replay).
  const handleApplyFavorite = (recipe: FavoriteFormulaRecipe) => {
    setFavoriteRequest(recipe);
    navigate("/");
    setView("calculator");
    trackEvent("favorite_applied");
  };

  const handleFormulaSaved = () => {
    // A stale repeatRequest/repeatSessionRequest/favoriteRequest would otherwise replay
    // itself into the freshly remounted calculator (see useFormulaCalculatorState's
    // apply-on-render effect).
    setRepeatRequest(null);
    setRepeatSessionRequest(null);
    setFavoriteRequest(null);
    setFormResetKey(key => key + 1);
  };

  return (
    <div>
      <a href="#main-content" className="skip-link">
        {t("app.skipToContent")}
      </a>
      <div className="app-shell">
        <SideNav view={activeView} onViewChange={handleViewChange} isAdmin={isAdmin} onBrandClick={goHome} />
        <div className="app-shell__body">
          <header className="app-header">
            <div className="app-topbar">
              <button type="button" className="app-brand" onClick={goHome} aria-label={t("nav.calculator")}>
                <img className="app-brand__mark" src="/favicon.svg" alt="" width="22" height="22" />
                <span className="app-brand__name">
                  {t("app.titlePrefix")}
                  <em>{t("app.titleAccent")}</em>
                </span>
              </button>
              <p className="app-topbar__title">
                <span className="app-topbar__group">{t(`nav.groups.${NAV_GROUP[activeView]}`)}</span>
                <span className="app-topbar__separator" aria-hidden="true">
                  /
                </span>
                <span>{t(`nav.${activeView}`)}</span>
              </p>
              <Nav view={activeView} onViewChange={handleViewChange} isAdmin={isAdmin} />
              <div className="app-topbar__account">
                <button type="button" className="app-topbar__search" onClick={() => setIsSearchOpen(true)}>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    aria-hidden="true"
                  >
                    <path d="M11 4a7 7 0 1 1 0 14a7 7 0 1 1 0-14zM20 20l-4-4" />
                  </svg>
                  <span className="app-topbar__search-text">{t("nav.search")}</span>
                  <kbd>Ctrl K</kbd>
                </button>
                <div className="app-topbar__prefs">
                  <ThemeSwitcher />
                  <LanguageSwitcher />
                </div>
                <AccountMenu
                  email={user.email}
                  onChangePassword={() => setIsChangePasswordOpen(true)}
                  onSignOut={() => signOut(auth)}
                  prefs={
                    <>
                      <ThemeSwitcher />
                      <LanguageSwitcher />
                    </>
                  }
                />
              </div>
            </div>
          </header>
          <SectionSearch
            open={isSearchOpen}
            onOpenChange={setIsSearchOpen}
            onViewChange={handleViewChange}
            isAdmin={isAdmin}
          />
          {!isOnline && (
            <p className="offline-banner" role="status">
              {t("app.offlineBanner")}
            </p>
          )}
          {isChangePasswordOpen && (
            <Suspense fallback={null}>
              <ChangePasswordModal user={user} onClose={() => setIsChangePasswordOpen(false)} />
            </Suspense>
          )}
          <main className="app-main" id="main-content" tabIndex={-1}>
            <Suspense fallback={null}>
              <Routes>
                <Route path="/reference" element={<ReferenceIndexPage />} />
                <Route path="/guides/:guideId" element={<GuideCheatSheetPage />} />
                <Route path="/:brandId" element={<BrandCheatSheetPage />} />
                <Route
                  path="/"
                  element={
                    <>
                      {view === "calculator" && (
                        <FormulaCalculator
                          key={formResetKey}
                          appliedBy={user.email ?? "unknown"}
                          repeatRequest={repeatRequest}
                          favoriteRequest={favoriteRequest}
                          onSaved={handleFormulaSaved}
                          pinnedFormula={pinnedFormula}
                          onPinnedFormulaChange={handlePinnedFormulaChange}
                          comparedVisit={comparedVisit}
                        />
                      )}
                      {view === "correction" && <ColorCorrectionCalculator />}
                      {view === "bleach" && <BleachCalculator />}
                      {view === "complex" && (
                        <ComplexColoringCalculator
                          key={formResetKey}
                          appliedBy={user.email ?? "unknown"}
                          repeatRequest={repeatSessionRequest}
                          onSaved={handleFormulaSaved}
                          pinnedSession={pinnedSession}
                          onPinnedSessionChange={handlePinnedSessionChange}
                          comparedVisit={comparedSessionVisit}
                        />
                      )}
                      {view === "prepigment" && <PrePigmentationCalculator />}
                      {view === "history" && (
                        <HistoryView
                          onRepeat={handleRepeat}
                          onCompare={handleCompare}
                          isComparing={pinnedFormula !== null}
                          isComparingSession={pinnedSession !== null}
                          isAdmin={isAdmin}
                          currentUserEmail={user.email ?? ""}
                        />
                      )}
                      {view === "analytics" && <AnalyticsView isAdmin={isAdmin} currentUserEmail={user.email ?? ""} />}
                      {view === "favorites" && (
                        <FavoritesPage
                          appliedBy={user.email ?? "unknown"}
                          brands={brands}
                          onApply={handleApplyFavorite}
                        />
                      )}
                      {view === "palette" && isAdmin && <PaletteAdminView />}
                      {view === "orders" && isAdmin && <OrderListView />}
                      {view === "team" && isAdmin && <TeamView />}
                    </>
                  }
                />
              </Routes>
            </Suspense>
          </main>
        </div>
      </div>
      <BottomNav view={activeView} onViewChange={handleViewChange} isAdmin={isAdmin} />
    </div>
  );
}
