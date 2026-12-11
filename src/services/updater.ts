import {
  APP_VERSION,
  APP_VERSION_CODE,
  GITHUB_LATEST_RELEASE_API,
  RELEASES_PAGE_URL,
  VERSION_MANIFEST_URL
} from '../version';

export interface RemoteVersionManifest {
  version: string;
  versionCode: number;
  publishedAt?: string;
  notes: string[];
  androidApkUrl: string;
  macosDmgUrl: string;
  webUrl: string;
}

export interface UpdateCheckResult {
  hasUpdate: boolean;
  currentVersion: string;
  currentVersionCode: number;
  manifest: RemoteVersionManifest | null;
  checkedAt: number;
  error?: string;
}

export function compareSemver(a: string, b: string): number {
  const pa = a.replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
  const pb = b.replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const da = pa[i] ?? 0;
    const db = pb[i] ?? 0;
    if (da > db) return 1;
    if (da < db) return -1;
  }
  return 0;
}

export function getRuntimePlatform(): 'android' | 'macos' | 'web' {
  if (typeof window !== 'undefined' && window.SurBenchAndroid) return 'android';
  if (
    typeof navigator !== 'undefined' &&
    /Macintosh/i.test(navigator.userAgent) &&
    typeof window !== 'undefined' &&
    window.location.hostname === '127.0.0.1' &&
    window.location.port !== '5173' &&
    window.location.port !== '4173'
  ) {
    return 'macos';
  }
  return 'web';
}

export async function checkForUpdates(): Promise<UpdateCheckResult> {
  const checkedAt = Date.now();

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return {
      hasUpdate: false,
      currentVersion: APP_VERSION,
      currentVersionCode: APP_VERSION_CODE,
      manifest: null,
      checkedAt,
      error: 'Device is offline'
    };
  }

  // Prefer native version reported by Android APK if available
  const nativeInfo = (() => {
    try {
      const raw = window.SurBenchAndroid?.getAppInfo();
      return raw ? (JSON.parse(raw) as { versionName?: string; versionCode?: number }) : null;
    } catch {
      return null;
    }
  })();

  const localVer = nativeInfo?.versionName ?? APP_VERSION;
  const localCode = nativeInfo?.versionCode ?? APP_VERSION_CODE;

  try {
    // 1. Primary check: version.json hosted on GitHub Pages
    const res = await fetch(`${VERSION_MANIFEST_URL}?t=${checkedAt}`, {
      cache: 'no-store'
    });
    if (res.ok) {
      const data = (await res.json()) as RemoteVersionManifest;
      const semverNewer = compareSemver(data.version, localVer) > 0;
      const codeNewer =
        typeof data.versionCode === 'number' && data.versionCode > localCode;
      return {
        hasUpdate: semverNewer || codeNewer,
        currentVersion: localVer,
        currentVersionCode: localCode,
        manifest: data,
        checkedAt
      };
    }
  } catch {
    // fall through to GitHub Releases API
  }

  try {
    // 2. Fallback check: GitHub Releases API
    const relRes = await fetch(GITHUB_LATEST_RELEASE_API, {
      headers: { Accept: 'application/vnd.github+json' }
    });
    if (relRes.ok) {
      const rel = (await relRes.json()) as {
        tag_name?: string;
        body?: string;
        published_at?: string;
        assets?: { name: string; browser_download_url: string }[];
      };
      const tagVer = (rel.tag_name ?? localVer).replace(/^v/i, '');
      const apkAsset = rel.assets?.find((a) => a.name.toLowerCase().endsWith('.apk'));
      const dmgAsset = rel.assets?.find((a) => a.name.toLowerCase().endsWith('.dmg'));
      const manifest: RemoteVersionManifest = {
        version: tagVer,
        versionCode: localCode + (compareSemver(tagVer, localVer) > 0 ? 1 : 0),
        publishedAt: rel.published_at,
        notes: rel.body
          ? rel.body
              .split('\n')
              .map((l) => l.replace(/^[-*]\s*/, '').trim())
              .filter(Boolean)
              .slice(0, 4)
          : ['New release available on GitHub'],
        androidApkUrl: apkAsset?.browser_download_url ?? `${RELEASES_PAGE_URL}`,
        macosDmgUrl: dmgAsset?.browser_download_url ?? `${RELEASES_PAGE_URL}`,
        webUrl: 'https://anshuk-dev.github.io/surbench-riyaaz-studio/'
      };

      return {
        hasUpdate: compareSemver(tagVer, localVer) > 0,
        currentVersion: localVer,
        currentVersionCode: localCode,
        manifest,
        checkedAt
      };
    }
  } catch (err) {
    return {
      hasUpdate: false,
      currentVersion: localVer,
      currentVersionCode: localCode,
      manifest: null,
      checkedAt,
      error: err instanceof Error ? err.message : 'Unable to reach update server'
    };
  }

  return {
    hasUpdate: false,
    currentVersion: localVer,
    currentVersionCode: localCode,
    manifest: null,
    checkedAt,
    error: 'Update check unavailable'
  };
}
