import { describe, it, expect } from "vitest";
import { isAppSumoCode, isValidCode, licenseRecord, redeemCode } from "@/lib/license";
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
  it("accepts AppSumo AS-LEAD-XXXXX-XXXXX codes in any case", () => {
    expect(isAppSumoCode("AS-LEAD-ABCDE-FGHIJ")).toBe(true);
    expect(isAppSumoCode("as-lead-abcde-fghij")).toBe(true);
    expect(isAppSumoCode("  as-lead-a1b2c-d3e4f  ")).toBe(true);
    expect(isValidCode("as-lead-abcde-fghij")).toBe(true);
  });
  it("rejects malformed AppSumo codes", () => {
    expect(isAppSumoCode("AS-LEAD-ABCD-FGHIJ")).toBe(false);
    expect(isAppSumoCode("AS-LEAD-ABCDE-FGHIJK")).toBe(false);
    expect(isAppSumoCode("AS-LEAD-ABCDE_FGHIJ")).toBe(false);
    expect(isAppSumoCode("XX-LEAD-ABCDE-FGHIJ")).toBe(false);
    expect(isAppSumoCode("AS-LEAD-ABCDE")).toBe(false);
    expect(isValidCode("AS-LEA")).toBe(false);
    expect(isValidCode("")).toBe(false);
  });
  it("saves an activated AppSumo license as lifetime access", () => {
    localStorage.clear();
    expect(redeemCode("as-lead-abcde-fghij")).toBe(true);
    const rec = licenseRecord();
    expect(rec?.code).toBe("AS-LEAD-ABCDE-FGHIJ");
    expect(rec?.plan).toBe("lifetime");
    expect(rec?.source).toBe("appsumo");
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
