import { Download, RefreshCw, X } from 'lucide-react';
import type { RemoteVersionManifest } from '../services/updater';

export interface AndroidUpdateProgress {
  status: 'idle' | 'downloading' | 'permission_required' | 'installing' | 'error';
  progress: number;
  message?: string;
}

interface UpdatePromptBarProps {
  currentVersion: string;
  manifest: RemoteVersionManifest;
  platform: 'android' | 'macos' | 'web';
  androidProgress: AndroidUpdateProgress;
  onUpgradeNow: () => void;
  onDismiss: () => void;
}

export function UpdatePromptBar({
  currentVersion,
  manifest,
  platform,
  androidProgress,
  onUpgradeNow,
  onDismiss
}: UpdatePromptBarProps) {
  const isBusy =
    androidProgress.status === 'downloading' ||
    androidProgress.status === 'installing';

  return (
    <div className="update-banner" role="region" aria-label="Application update available">
      <div className="update-banner-main">
        <div className="update-banner-text">
          <strong>
            Update available: v{manifest.version} (installed v{currentVersion})
          </strong>
          {manifest.notes.length > 0 && (
            <span className="update-banner-notes">
              {manifest.notes[0]}
            </span>
          )}
          {androidProgress.message && (
            <span className="mono" style={{ fontSize: '0.76rem', color: 'var(--accent-brass)' }}>
              {androidProgress.message}
            </span>
          )}
        </div>

        <div className="update-banner-actions">
          {androidProgress.status === 'downloading' && (
            <span className="mono" style={{ fontSize: '0.78rem', fontWeight: 600 }}>
              {androidProgress.progress}%
            </span>
          )}

          <button
            type="button"
            className="btn-primary"
            onClick={onUpgradeNow}
            disabled={isBusy}
          >
            {platform === 'web' ? <RefreshCw size={14} /> : <Download size={14} />}
            <span>
              {isBusy
                ? androidProgress.status === 'installing'
                  ? 'Installing...'
                  : 'Downloading APK...'
                : platform === 'android'
                  ? 'Download & Install APK'
                  : platform === 'macos'
                    ? 'Download macOS Update'
                    : 'Update Now'}
            </span>
          </button>

          <button
            type="button"
            className="btn-secondary"
            onClick={onDismiss}
            aria-label="Dismiss update prompt"
          >
            <X size={14} />
          </button>
        </div>
      </div>

      {androidProgress.status === 'downloading' && (
        <div className="update-progress-track" aria-label="APK download progress">
          <div
            className="update-progress-fill"
            style={{ width: `${Math.max(4, androidProgress.progress)}%` }}
          />
        </div>
      )}
    </div>
  );
}
