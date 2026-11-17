import { describe, it, expect } from "vitest";
import { isAppSumoCode, isValidCode, licenseRecord, redeemCode } from "@/lib/license";
import { parseLeads, parseCsvRows, renderSms, sampleCsv, smsHref, SMS_TEMPLATES, toCampaignCsv } from "@/lib/campaign";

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
    const lead = leads[0];
    if (!lead) throw new Error("Expected a parsed lead");
    expect(lead.industry).toBe("HVAC, Repair");
    expect(renderSms("Hey {name}, {industry}?", lead)).toBe("Hey Mike, hvac, repair?");
  });
  it("sample has 50 leads and export has a row each", () => {
    const leads = parseLeads(sampleCsv());
    expect(leads).toHaveLength(50);
    expect(toCampaignCsv(leads, "Hi {name}").split("\n")).toHaveLength(51);
  });
  it("generates exactly 9 words for every built-in template and multi-word industries", () => {
    for (const template of SMS_TEMPLATES) {
      const message = renderSms(template, { name: "Salah El hamouni", phone: "+12125550101", industry: "Cosmetic Dentistry", lastVisit: "" });
      expect(message.split(/\s+/)).toHaveLength(9);
      expect(message).toContain("Salah");
      expect(message).not.toContain("{");
    }
  });
  it("creates one-tap SMS links with normalized phones and encoded messages", () => {
    expect(smsHref("+1 (212) 555-0101", "Hi Salah, ready? & yes")).toBe("sms:+12125550101?body=Hi%20Salah%2C%20ready%3F%20%26%20yes");
    expect(smsHref("unavailable", "Hi")).toBe("");
  });
  it("reads BOM, semicolon CSV and first/last name columns", () => {
    expect(parseLeads('\uFEFFFirst Name;Last Name;Mobile;Service\r\nSalah;El hamouni;+12125550101;HVAC')).toEqual([{ name: "Salah El hamouni", phone: "+12125550101", industry: "HVAC", lastVisit: "" }]);
    expect(() => parseLeads("Customer,Email\nSalah,hello@example.com")).toThrow("column headers");
    expect(() => parseLeads('Name,Phone\n"Salah,123')).toThrow("quoted field");
  });
  it("exports every parsed lead and fully substituted messages", () => {
    const leads = parseLeads('Name,Phone,Service\n"Salah, Jr",+12125550101,HVAC\nAnna,2125550102,Roofing');
    const exported = parseCsvRows(toCampaignCsv(leads, SMS_TEMPLATES[0] ?? ""));
    expect(exported).toHaveLength(3);
    expect(exported[1]?.[0]).toBe("Salah, Jr");
    expect(exported[1]?.[5]).toBe("Hey Salah, still need help? Let's get you booked.");
    expect(exported[2]?.[5]).toBe("Hey Anna, still need help? Let's get you booked.");
  });
});
