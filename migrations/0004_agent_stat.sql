-- AI-assistant (MCP) usage: aggregate counts per day × channel × tool × country. No queries, no personal data.
CREATE TABLE "agent_stat" (
    "day" DATETIME NOT NULL,
    "channel" TEXT NOT NULL,
    "tool" TEXT NOT NULL,
    "country_code" TEXT NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 0,
    "answered" INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY ("day", "channel", "tool", "country_code")
);
