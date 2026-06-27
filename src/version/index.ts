export type SemVer = string;

export interface VersionRange {
  min?: SemVer;
  max?: SemVer;
  inclusive?: boolean;
}

export interface VersionCompatibility {
  sdkVersion: SemVer;
  pluginVersion: SemVer;
  runtimeVersion?: SemVer;
  compatible: boolean;
  reason?: string;
}

export type CompatibilityResult =
  | { compatible: true }
  | { compatible: false; reason: string };

export interface VersionConstraint {
  pluginSdk: VersionRange;
  runtime: VersionRange;
  node?: VersionRange;
}

export function compareVersions(a: SemVer, b: SemVer): -1 | 0 | 1 {
  const pa = a.split(".").map(Number);
  const pb = b.split(".").map(Number);
  for (let i = 0; i < 3; i++) {
    const na = pa[i] || 0;
    const nb = pb[i] || 0;
    if (na > nb) return 1;
    if (na < nb) return -1;
  }
  return 0;
}

export function satisfiesVersion(version: SemVer, range: VersionRange): boolean {
  if (range.min && compareVersions(version, range.min) < 0) return false;
  if (range.max) {
    const cmp = compareVersions(version, range.max);
    if (cmp > 0) return false;
    if (cmp === 0 && range.inclusive === false) return false;
  }
  return true;
}

export function checkPluginCompatibility(
  pluginSdkVersion: SemVer,
  constraint: VersionConstraint,
): CompatibilityResult {
  if (!satisfiesVersion(pluginSdkVersion, constraint.pluginSdk)) {
    return {
      compatible: false,
      reason: `Plugin SDK version ${pluginSdkVersion} does not satisfy required range (min: ${constraint.pluginSdk.min}, max: ${constraint.pluginSdk.max})`,
    };
  }
  return { compatible: true };
}
