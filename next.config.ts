import type { NextConfig } from "next";
// Without these, `next dev` adds its own text to AGENTS.md every time it runs.
const config: NextConfig = { agentRules: false, experimental: { agentUpgrade: false } };
export default config;
