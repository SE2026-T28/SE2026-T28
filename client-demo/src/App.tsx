import { useEffect, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { ConfigError } from "./config";
import { loadProfile, type ProfileResult } from "./profile";
import { currentPath, getConfig, getUserManager, takeCallbackUrl, takeLogoutReturn } from "./runtime";
import {
  ERROR_MESSAGES,
  endLogoutGuard,
  handleCallbackOnce,
  login,
  logout,
  processLogoutReturn,
  restoreSession,
  type CallbackResult,
  type Session,
} from "./session";

export const PROFILE_MESSAGES = {
  forbidden: "Access to the profile API was not granted (insufficient scope).",
  expired: "Your session expired. Please log in again.",
  error: "Could not load the profile. Try again later.",
} as const;

export const LOGOUT_WARNING =
  "Token revocation failed. Signing out at the identity provider normally ends this session's tokens as well; if it did not, issued access tokens stay valid for up to 300 seconds and a refresh token can keep being renewed until the identity provider session ends.";
export const LOGOUT_CLEAR_FAILED =
  "Logout failed: the local session could not be cleared on this device, so you may still be signed in. Close this tab or clear site data, then try again.";
export const LOGOUT_LOCAL_ONLY =
  "Could not reach the identity provider to end its session. You are logged out of this app only.";

type ProfileState = { status: "loading" } | ProfileResult;

// Shared page frame. Visual only: every text, role and test id lives in the children.
function Shell({ wide, children }: { wide?: boolean; children: ReactNode }) {
  return (
    <main className="page">
      <div className={wide ? "card card--wide" : "card"}>
        <header className="brand">
          <div className="brand-identity">
            <span className="brand-mark" aria-hidden="true">
              A4
            </span>
            <div>
              <h1>APP-04 Demo Client</h1>
              <p className="brand-sub">OpenID Connect · Authorization Code + PKCE</p>
            </div>
          </div>
          {wide && <span className="brand-tag">IDENTITY LAB / MVP DEMO</span>}
        </header>
        {children}
      </div>
    </main>
  );
}

// Verified ID Token session in, API data out. Nothing here is rendered for a user that is not verified.
function Dashboard({
  session,
  onLogout,
  onExpired,
}: {
  session: Session;
  onLogout: () => void;
  onExpired: () => void;
}) {
  const [profile, setProfile] = useState<ProfileState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const expiredRef = useRef(onExpired); // keeps the effect from re-running on every parent render
  expiredRef.current = onExpired;

  useEffect(() => {
    let active = true;
    setProfile({ status: "loading" });
    let loading: Promise<ProfileResult>;
    try {
      loading = loadProfile(getUserManager(), getConfig().apiResource, session);
    } catch {
      loading = Promise.resolve({ status: "error" });
    }
    loading.then((r) => {
      if (!active) return;
      if (r.status === "expired") expiredRef.current();
      else setProfile(r);
    });
    return () => {
      active = false;
    };
  }, [session, attempt]);

  return (
    <Shell wide>
      <div className="dashboard-intro">
        <div>
          <p className="eyebrow">PHIÊN LÀM VIỆC / ĐÃ XÁC THỰC</p>
          <p className="badge">Logged in</p>
          <h2>Đăng nhập thành công</h2>
          <p className="muted">Ứng dụng đã kiểm tra phiên OIDC và đang truy cập API thay mặt tài khoản của bạn.</p>
        </div>
        <div className="identity-emblem" aria-hidden="true"><span>✓</span></div>
      </div>
      <div className="section-heading">
        <div><p className="eyebrow">01 / LUỒNG XÁC THỰC</p><h3>Các bước trong luồng demo</h3></div>
        <p>API chỉ nhận request khi Access Token hợp lệ.</p>
      </div>
      <ol className="flow" aria-label="Luồng đăng nhập và truy cập API">
        <li className="is-complete">Đăng nhập</li>
        <li>Xác thực MFA (khi được yêu cầu)</li>
        <li>Cấp quyền (khi được yêu cầu)</li>
        <li className={profile.status === "ok" ? "is-complete" : ""}>Truy cập API</li>
      </ol>
      <div className="dashboard-grid">
        <section className="panel info-card" aria-label="Tài khoản hiện tại">
          <p className="card-index">IDENTITY / 01</p>
          <h3>Tài khoản hiện tại</h3>
          <p className="panel-description">Thông tin của phiên đã được ứng dụng xác minh.</p>
          {session.email && <p className="account-email">{session.email}</p>}
          <details className="technical-details">
            <summary>Chi tiết kỹ thuật</summary>
            <dl className="kv">
              <dt>sub</dt>
              <dd>{session.sub}</dd>
            </dl>
          </details>
        </section>
        <section className="panel info-card" aria-label="Protected API profile">
          <p className="card-index">RESOURCE / 02</p>
          <h2>Protected API</h2>
          <p className="panel-description">Access Token cho phép đọc hồ sơ từ API được bảo vệ.</p>
          {profile.status === "loading" && <p className="loading">Loading profile…</p>}
          {profile.status === "ok" && (
            <>
              <p className="api-success">API đã xác nhận đúng tài khoản đang đăng nhập.</p>
              <dl className="kv">
                <dt>API sub</dt>
                <dd data-testid="api-sub">{profile.sub}</dd>
              </dl>
            </>
          )}
          {profile.status === "forbidden" && <p className="notice notice-alert" role="alert">{PROFILE_MESSAGES.forbidden}</p>}
          {profile.status === "error" && (
            <>
              <p className="notice notice-alert" role="alert">{PROFILE_MESSAGES.error}</p>
              <button type="button" className="btn btn-secondary" onClick={() => setAttempt((n) => n + 1)}>
                Retry
              </button>
            </>
          )}
        </section>
      </div>
      <section className="session-footer" aria-label="Quản lý phiên">
        <div>
          <p className="eyebrow">02 / QUẢN LÝ PHIÊN</p>
          <h3>Kết thúc phiên an toàn</h3>
          <p className="action-help">Ứng dụng sẽ thử thu hồi token, xóa phiên trên thiết bị và hỏi bạn có muốn kết thúc phiên Identity Server. Nếu bước nào thất bại, trang sẽ hiển thị trạng thái tương ứng.</p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={onLogout}>Logout</button>
      </section>
    </Shell>
  );
}

function LoggedOutNotice({ kind }: { kind: Notice }) {
  if (kind === "expired") return <p className="notice notice-info" role="status">{PROFILE_MESSAGES.expired}</p>;
  if (kind === "clear_failed") return <p className="notice notice-alert" role="alert">{LOGOUT_CLEAR_FAILED}</p>; // never "You are logged out."
  return (
    <>
      <p className="notice notice-info" role="status">
        You are logged out.
      </p>
      {kind === "revoke_failed" && (
        <p className="notice notice-alert" role="alert">
          {LOGOUT_WARNING}
        </p>
      )}
      {kind === "local_only" && (
        <p className="notice notice-alert" role="alert">
          {LOGOUT_LOCAL_ONLY}
        </p>
      )}
    </>
  );
}

type Notice = "expired" | "logged_out" | "revoke_failed" | "local_only" | "clear_failed";

function RegistrationLink() {
  try {
    return (
      <a className="btn btn-secondary" href={new URL("/register", getConfig().authority).href}>
        Đăng ký
      </a>
    );
  } catch {
    return null; // Keep the existing configuration-error UI usable.
  }
}

function Home({ initialSession }: { initialSession?: Session }) {
  const [error, setError] = useState<string | null>(null);
  const [session, setSession] = useState<Session | null>(initialSession ?? null);
  const [ready, setReady] = useState(initialSession !== undefined);
  const [pending, setPending] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);

  useEffect(() => {
    if (initialSession) return;
    let active = true;
    let restoring: Promise<Session | null>;
    try {
      const um = getUserManager();
      // post-logout return first (consumes the logout flags), then whatever session is left
      restoring = takeLogoutReturn()
        .then((r) => {
          if (r.returned && active) setNotice(r.revokeFailed ? "revoke_failed" : "logged_out");
        })
        .catch(() => {})
        .then(() => restoreSession(um));
    } catch (e) {
      if (e instanceof ConfigError) setError(e.message);
      restoring = Promise.resolve(null);
    }
    restoring
      .catch(() => null)
      .then((s) => {
        if (!active) return;
        setSession(s);
        setReady(true);
      });
    return () => {
      active = false;
    };
  }, [initialSession]);

  // Back/forward cache restores the old DOM without running effects. Hide everything at once
  // (no protected data while the async re-check runs, and no stuck "pending" Login button), then
  // consume logout flags left by a logout that navigated away and re-check the stored session.
  useEffect(() => {
    function onPageShow(e: PageTransitionEvent) {
      if (!e.persisted) return;
      setSession(null);
      setLoggingOut(false);
      setPending(false);
      setReady(false); // synchronous: shows "Loading…" until the check finishes
      setNotice(null); // a stale notice from before the freeze must not outlive this restore
      endLogoutGuard(); // a "redirected" logout left the guard set; this page is usable again
      let um;
      try {
        um = getUserManager();
      } catch {
        setReady(true);
        return;
      }
      processLogoutReturn(um, window.location.href)
        .then((r) => {
          if (r.returned) setNotice(r.revokeFailed ? "revoke_failed" : "logged_out");
        })
        .catch(() => {})
        .then(() => restoreSession(um))
        .catch(() => null)
        .then((s) => {
          setSession(s);
          if (!s) setNotice((n) => n ?? "logged_out");
          setReady(true);
        });
    }
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, []);

  async function doLogin() {
    if (pending) return;
    setPending(true);
    setError(null);
    try {
      await login(getUserManager(), getConfig().apiResource);
      // the browser is navigating away; keep the button disabled
    } catch (e) {
      setError(e instanceof ConfigError ? e.message : "Could not start the login.");
      setPending(false);
    }
  }

  async function doLogout() {
    if (pending) return;
    // Drop the Dashboard (and its protected data) from the DOM BEFORE anything async or any
    // navigation: the page may be frozen in bfcache right after the redirect starts.
    flushSync(() => {
      setPending(true);
      setSession(null);
      setLoggingOut(true);
      setNotice(null);
    });
    // fail closed: if logout() cannot even start (e.g. no config) nothing was cleared
    let outcome: Awaited<ReturnType<typeof logout>> = "clear_failed";
    try {
      outcome = await logout(getUserManager());
    } catch {
      // logout() itself never throws; getUserManager() can (ConfigError)
    }
    // "redirected": the browser is navigating to the Provider. The view stays the fixed
    // "Logging out…" screen with no protected data; a bfcache restore resets it (onPageShow).
    if (outcome === "redirected") return;
    setLoggingOut(false); // the redirect never started, show the final state here
    setNotice(outcome); // "local_only" (local cleared, IdP not reached) or "clear_failed" (not logged out)
    setPending(false);
  }

  if (!ready) {
    return (
      <Shell>
        <p className="loading">Loading…</p>
      </Shell>
    );
  }
  if (loggingOut) {
    return (
      <Shell>
        <p className="loading" role="status">
          Logging out…
        </p>
      </Shell>
    );
  }
  if (session) {
    return (
      <Dashboard
        session={session}
        onLogout={doLogout}
        onExpired={() => {
          setSession(null);
          setNotice("expired");
        }}
      />
    );
  }
  return (
    <Shell wide>
      <div className="home-hero">
        <div className="home-copy">
          <p className="eyebrow">SE2026-T28 / OIDC IDENTITY SERVER</p>
          <h2>Một lần xác thực.<br /><span>Nhiều lớp bảo vệ.</span></h2>
          <p className="lead">Đăng nhập qua Identity Server để xem hồ sơ từ API được bảo vệ.</p>
          <p className="hero-detail">Theo dõi hành trình từ đăng nhập, MFA và cấp quyền đến khi ứng dụng nhận được dữ liệu của đúng tài khoản.</p>
          {notice && <LoggedOutNotice kind={notice} />}
          {error && <p className="notice notice-alert" role="alert">Login failed: {error}</p>}
          <div className="actions">
            {notice === "clear_failed" && (
              <button type="button" className="btn btn-secondary" onClick={doLogout} disabled={pending}>Retry logout</button>
            )}
            <button type="button" className="btn btn-primary" onClick={doLogin} disabled={pending}>Login</button>
            <RegistrationLink />
          </div>
          <p className="hero-caption">Tài khoản được tạo tại Identity Server. Ứng dụng mẫu không nhận mật khẩu của bạn.</p>
        </div>
        <div className="system-map" aria-label="Sơ đồ luồng đăng nhập OIDC">
          <div className="map-head">SƠ ĐỒ HỆ THỐNG <span>APP-04</span></div>
          <div className="map-node"><span className="map-node-icon">01</span><div><strong>Ứng dụng React</strong><small>Yêu cầu đăng nhập qua OIDC</small></div></div>
          <div className="map-connector" aria-hidden="true" />
          <div className="map-node map-node-primary"><span className="map-node-icon">02</span><div><strong>Identity Server</strong><small>Mật khẩu · MFA · Consent</small></div></div>
          <div className="map-connector" aria-hidden="true" />
          <div className="map-node"><span className="map-node-icon">03</span><div><strong>Protected API</strong><small>Kiểm Access Token trước khi trả dữ liệu</small></div></div>
          <div className="map-foot">Authorization Code + PKCE <span>↗</span></div>
        </div>
      </div>
      <section className="capabilities" aria-label="Những chức năng có thể thử">
        <div className="section-heading"><div><p className="eyebrow">KHÁM PHÁ BẢN DEMO</p><h3>Những gì bạn có thể kiểm chứng</h3></div></div>
        <div className="capability-grid">
          <article><span>01 /</span><h4>Đăng ký & xác thực</h4><p>Tạo tài khoản, đăng nhập và hoàn thành bước MFA trên Identity Server.</p></article>
          <article><span>02 /</span><h4>Cấp quyền truy cập</h4><p>Đồng ý quyền cho ứng dụng rồi dùng Access Token gọi API bảo vệ.</p></article>
          <article><span>03 /</span><h4>Phiên & đăng xuất</h4><p>Làm mới token, thu hồi quyền và kiểm tra dữ liệu không xuất hiện lại sau logout.</p></article>
        </div>
      </section>
    </Shell>
  );
}

function Callback() {
  const [result, setResult] = useState<CallbackResult | null>(null);

  const [url] = useState(takeCallbackUrl);

  useEffect(() => {
    let active = true;
    let handling: Promise<CallbackResult>;
    try {
      handling = handleCallbackOnce(getUserManager(), url);
    } catch {
      handling = Promise.resolve({ ok: false, error: "exchange_failed" });
    }
    handling.then((r) => {
      if (active) setResult(r);
    });
    return () => {
      active = false;
    };
  }, [url]);

  if (!result) {
    return (
      <Shell>
        <p className="loading">Signing in…</p>
      </Shell>
    );
  }
  if (result.ok) return <Home initialSession={result.session} />;
  return (
    <Shell>
      <p className="notice notice-alert" role="alert">
        Login failed: {ERROR_MESSAGES[result.error]}
        {result.oauthCode && ` (${result.oauthCode})`}
      </p>
      <div className="actions">
        <a className="btn btn-primary" href="/">
          Back to login
        </a>
      </div>
    </Shell>
  );
}

export function App() {
  return currentPath() === "/callback" ? <Callback /> : <Home />;
}
