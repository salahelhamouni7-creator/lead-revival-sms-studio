import { describe, it, expect } from "vitest";
import { isValidCode } from "@/lib/license";
import { parseLeads, renderSms, sampleCsv, toCampaignCsv } from "@/lib/campaign";

describe("license codes", () => {
  it("accepts FAST-/DOPA-/DEAD- prefixes", () => {
    expect(isValidCode("FAST-1")).toBe(true);
    expect(isValidCode("dopa-x")).toBe(true);
    expect(isValidCode("DEAD-9")).toBe(true);
  });
  it("accepts 8+ chars, rejects shorter", () => {
    expect(isValidCode("ABCDEFGH")).toBe(true);
    expect(isValidCode("ABC123")).toBe(false);
  });
});

describe("campaign", () => {
  it("parses quoted CSV and fills template", () => {
    const leads = parseLeads('Name,Phone,Service,Last Visit\n"Mike Smith",555-1,"HVAC, Repair",2024-01-01');
    expect(leads[0]!.industry).toBe("HVAC, Repair");
    expect(renderSms("Hey {name}, {industry}?", leads[0]!)).toBe("Hey Mike, hvac, repair?");
  });
  it("sample has 50 leads and export has a row each", () => {
    const leads = parseLeads(sampleCsv());
    expect(leads).toHaveLength(50);
    expect(toCampaignCsv(leads, "Hi {name}").split("\n")).toHaveLength(51);
  });
});
