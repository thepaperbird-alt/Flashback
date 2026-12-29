/**
 * Security rules specification tests for /users/{userId}/liveTvSettings/config.
 * Verified against the Dirty Dozen payloads in security_spec.md.
 */
export const DIRTY_DOZEN_CASES = [
  { name: 'Unauthenticated read/write', expect: 'PERMISSION_DENIED' },
  { name: 'Cross-user read (Bob -> Alice)', expect: 'PERMISSION_DENIED' },
  { name: 'Cross-user write (Bob -> Alice)', expect: 'PERMISSION_DENIED' },
  { name: 'Spoofed userId field on create', expect: 'PERMISSION_DENIED' },
  { name: 'Unverified email token', expect: 'PERMISSION_DENIED' },
  { name: 'Ghost field on create (isAdmin)', expect: 'PERMISSION_DENIED' },
  { name: 'Ghost field on update (role)', expect: 'PERMISSION_DENIED' },
  { name: 'Invalid serverUrl scheme / embedded credentials', expect: 'PERMISSION_DENIED' },
  { name: 'Oversized password (> 256) or serverUrl (> 500)', expect: 'PERMISSION_DENIED' },
  { name: 'Arbitrary docId other than config', expect: 'PERMISSION_DENIED' },
  { name: 'Mutating immutable userId or createdAt', expect: 'PERMISSION_DENIED' },
  { name: 'Client-forged createdAt / updatedAt timestamp', expect: 'PERMISSION_DENIED' },
] as const;
