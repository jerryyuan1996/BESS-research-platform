import {writeReport} from './runtime-io.mjs';

/** Compatibility status for the retired unattended entry. */
export async function unattendedPolicyResearch(){
  return {cycle:new Date().toISOString().slice(0,10),status:'manual_only',published:false,providerRequests:0,usage:null,blockers:['Human review only. No external model is installed.']};
}
await writeReport('policy-research.json',await unattendedPolicyResearch());
console.log('Policy research requires human review. No model was called.');
