export type PlatformKey =
  | 'windows_exe'
  | 'windows_zip'
  | 'linux_deb'
  | 'linux_rpm'
  | 'linux_appimage'
  | 'macos_dmg'
  | 'macos_pkg';

export type OsFamily = 'windows' | 'linux' | 'macos';

export interface ReleaseAsset {
  filename: string;
  url: string;
  sha256: string;
  size_mb: number;
}

export interface ReleaseManifest {
  version: string;
  tag: string;
  released_at: string;
  release_url: string;
  checksums_url: string;
  platforms: Record<PlatformKey, ReleaseAsset>;
}

export const FALLBACK_MANIFEST: ReleaseManifest = {
  version: '1.1.9',
  tag: 'v1.1.9',
  released_at: '2026-12-07T11:37:05Z',
  release_url: 'https://github.com/ShinRyu04/Nakroth/releases/tag/v1.1.9',
  checksums_url: 'https://github.com/ShinRyu04/Nakroth/releases/download/v1.1.9/SHA256SUMS.txt',
  platforms: {
    windows_exe: {
      filename: 'Nakroth-Setup-1.1.9-x64.exe',
      url: 'https://github.com/ShinRyu04/Nakroth/releases/download/v1.1.9/Nakroth-Setup-1.1.9-x64.exe',
      sha256: 'a918bdd55256b539e05ea279dc6193f8f0dab4d7e5281a9729529e0048cfd315',
      size_mb: 32.19,
    },
    windows_zip: {
      filename: 'Nakroth-Windows-x64-Portable.zip',
      url: 'https://github.com/ShinRyu04/Nakroth/releases/download/v1.1.9/Nakroth-Windows-x64-Portable.zip',
      sha256: '2785a1c0f44a9d5662485afa3c6eda95727714f35be4907dfcc98e1a692dcc71',
      size_mb: 45.92,
    },
    linux_deb: {
      filename: 'nakroth_1.1.9_amd64.deb',
      url: 'https://github.com/ShinRyu04/Nakroth/releases/download/v1.1.9/nakroth_1.1.9_amd64.deb',
      sha256: '5dbdf2653f2cb6d04f643a68e36382132b11caec7c1dd10ecf2b1cbb60503fb4',
      size_mb: 38.68,
    },
    linux_rpm: {
      filename: 'nakroth-1.1.9-1.x86_64.rpm',
      url: 'https://github.com/ShinRyu04/Nakroth/releases/download/v1.1.9/nakroth-1.1.9-1.x86_64.rpm',
      sha256: '16b561721e62419c2c60e6e1ad3b3f9aab6924b4721749b96008e7a273a4130b',
      size_mb: 48.59,
    },
    linux_appimage: {
      filename: 'Nakroth-1.1.9-x86_64.AppImage',
      url: 'https://github.com/ShinRyu04/Nakroth/releases/download/v1.1.9/Nakroth-1.1.9-x86_64.AppImage',
      sha256: '54529d97ac23a649c9d623fb2d02991c0a6807a660c0c74847e1a717cf16cd6e',
      size_mb: 48.08,
    },
    macos_dmg: {
      filename: 'Nakroth-1.1.9-arm64.dmg',
      url: 'https://github.com/ShinRyu04/Nakroth/releases/download/v1.1.9/Nakroth-1.1.9-arm64.dmg',
      sha256: '930413a2b877b296aa0e795b068cba1428bf6d2634360e73e10e5e1e4de9d37e',
      size_mb: 47.72,
    },
    macos_pkg: {
      filename: 'Nakroth-1.1.9-arm64.pkg',
      url: 'https://github.com/ShinRyu04/Nakroth/releases/download/v1.1.9/Nakroth-1.1.9-arm64.pkg',
      sha256: '887d9e78f10938617a07743d9961df008e178147a4672ffb50dd5f7d9a26b689',
      size_mb: 45.96,
    },
  },
};

export const INSTALL_COMMANDS: Record<OsFamily, string> = {
  windows: 'irm https://github.com/ShinRyu04/Nakroth/releases/latest/download/install.ps1 | iex',
  linux: 'curl -fsSL https://github.com/ShinRyu04/Nakroth/releases/latest/download/install.sh | sh',
  macos: 'curl -fsSL https://github.com/ShinRyu04/Nakroth/releases/latest/download/install.sh | sh',
};

export function detectUserOs(): OsFamily {
  if (typeof navigator === 'undefined') return 'windows';
  const ua = `${navigator.userAgent} ${navigator.platform ?? ''}`.toLowerCase();
  if (ua.includes('mac') || ua.includes('darwin')) return 'macos';
  if (ua.includes('linux') || ua.includes('x11')) return 'linux';
  return 'windows';
}

export function primaryAssetForOs(manifest: ReleaseManifest, os: OsFamily): ReleaseAsset {
  switch (os) {
    case 'macos':
      return manifest.platforms.macos_dmg;
    case 'linux':
      return manifest.platforms.linux_deb;
    default:
      return manifest.platforms.windows_exe;
  }
}

export function assetUrl(path: string): string {
  const base = import.meta.env.BASE_URL || '/';
  return `${base}${path.replace(/^\/+/, '')}`;
}

export async function loadLatestManifest(): Promise<ReleaseManifest> {
  try {
    const res = await fetch(assetUrl('latest.json'), { cache: 'no-store' });
    if (res.ok) {
      const data = (await res.json()) as ReleaseManifest;
      if (data?.version && data?.platforms?.windows_exe) {
        return data;
      }
    }
  } catch {
    // Fallback to embedded v1.1.9 manifest cleanly
  }
  return FALLBACK_MANIFEST;
}
