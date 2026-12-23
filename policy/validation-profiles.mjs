/** Fixed source sets only. No authority to review a new document or model output. */
import {STATIC_POLICY_PROFILES,RADAR_POLICY_PROFILES} from './static-release.mjs';
export const TRUSTED_POLICY_PROFILES=Object.freeze([...STATIC_POLICY_PROFILES,...RADAR_POLICY_PROFILES]);
export {STATIC_HISTORICAL_EVALUATION as APPROVED_HISTORICAL_EVALUATION} from './static-release.mjs';
