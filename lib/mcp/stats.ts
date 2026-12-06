/** AI-assistant usage counter (KPI): +1 per tool call per UTC day × channel × tool × country. Aggregate only. */
import { db } from "../db";

export type AgentChannel = "mcp";

function today(): Date {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  return d;
}

/** Never throws: a failed counter must not fail the answer. */
export async function recordAgentCall(channel: AgentChannel, tool: string, countryCode: string, answered: boolean): Promise<void> {
  const day = today();
  try {
    await db.agentStat.upsert({
      where: { day_channel_tool_countryCode: { day, channel, tool, countryCode } },
      create: { day, channel, tool, countryCode, count: 1, answered: answered ? 1 : 0 },
      update: { count: { increment: 1 }, ...(answered ? { answered: { increment: 1 } } : {}) },
    });
  } catch (error) {
    console.error("[mcp] usage counter failed", error);
  }
}
