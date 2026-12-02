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
  version: '1.1.8',
  tag: 'v1.1.8',
  released_at: '2026-12-03T03:54:00Z',
  release_url: 'https://github.com/ShinRyu04/Nakroth/releases/tag/v1.1.8',
  checksums_url: 'https://github.com/ShinRyu04/Nakroth/releases/download/v1.1.8/SHA256SUMS.txt',
  platforms: {
    windows_exe: {
      filename: 'Nakroth-Setup-1.1.8-x64.exe',
      url: 'https://github.com/ShinRyu04/Nakroth/releases/download/v1.1.8/Nakroth-Setup-1.1.8-x64.exe',
      sha256: 'd3404bc378aaf0059eee8b8bdef031815936b30b9ce78a982169312eca7e0183',
      size_mb: 32.15,
    },
    windows_zip: {
      filename: 'Nakroth-Windows-x64-Portable.zip',
      url: 'https://github.com/ShinRyu04/Nakroth/releases/download/v1.1.8/Nakroth-Windows-x64-Portable.zip',
      sha256: 'f4360378744d3de7880af6f85f3e9d4058e53a1cb5f6a073bf4770a1474dae1e',
      size_mb: 45.84,
    },
    linux_deb: {
      filename: 'nakroth_1.1.8_amd64.deb',
      url: 'https://github.com/ShinRyu04/Nakroth/releases/download/v1.1.8/nakroth_1.1.8_amd64.deb',
      sha256: 'a213ac5a397ea4f87e330f26c3c04767d865ab015c4c5df50e5856429726141f',
      size_mb: 38.53,
    },
    linux_rpm: {
      filename: 'nakroth-1.1.8-1.x86_64.rpm',
      url: 'https://github.com/ShinRyu04/Nakroth/releases/download/v1.1.8/nakroth-1.1.8-1.x86_64.rpm',
      sha256: 'a9c6f1c0c44c46faea818fa55717a2344f231d07a1b027d4b65b21c7af3c1a0a',
      size_mb: 48.19,
    },
    linux_appimage: {
      filename: 'Nakroth-1.1.8-x86_64.AppImage',
      url: 'https://github.com/ShinRyu04/Nakroth/releases/download/v1.1.8/Nakroth-1.1.8-x86_64.AppImage',
      sha256: 'af0c736f3bdad0ce390aa890d54b3cd8a88c22ed475ee5e25d538e607fde7efe',
      size_mb: 47.75,
    },
    macos_dmg: {
      filename: 'Nakroth-1.1.8-arm64.dmg',
      url: 'https://github.com/ShinRyu04/Nakroth/releases/download/v1.1.8/Nakroth-1.1.8-arm64.dmg',
      sha256: '963670945b825def9880618fd1c1d9942eb1b7e9924ca9b69a8bc515fb55f975',
      size_mb: 47.38,
    },
    macos_pkg: {
      filename: 'Nakroth-1.1.8-arm64.pkg',
      url: 'https://github.com/ShinRyu04/Nakroth/releases/download/v1.1.8/Nakroth-1.1.8-arm64.pkg',
      sha256: '7ebe2b16bc73ffada1ebd655c20d77961a3435404538c845e0ba76b8adde73bf',
      size_mb: 45.64,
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
    // Fallback to embedded v1.1.8 manifest cleanly
  }
  return FALLBACK_MANIFEST;
}
