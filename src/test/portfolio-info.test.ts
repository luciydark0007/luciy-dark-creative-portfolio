import { describe, expect, it } from "vitest";
import { DESIGN_SERVICES, PORTFOLIO_CONTACT, buildPortfolioChatInstructions } from "../lib/portfolio-info";

describe("shared portfolio facts", () => {
  it("uses Akash's actual email in chatbot knowledge", () => {
    expect(PORTFOLIO_CONTACT.email).toBe("akstp114@gmail.com");
    expect(buildPortfolioChatInstructions()).toContain("mailto:akstp114@gmail.com");
  });

  it("uses Akash's actual phone and WhatsApp contact", () => {
    expect(PORTFOLIO_CONTACT.phone).toBe("+91 7275911437");
    expect(PORTFOLIO_CONTACT.whatsapp).toBe("https://wa.me/917275911437");
    expect(buildPortfolioChatInstructions()).toContain(PORTFOLIO_CONTACT.phone);
    expect(buildPortfolioChatInstructions()).toContain(PORTFOLIO_CONTACT.whatsapp);
  });

  it("grounds chatbot knowledge in every service shown on the website", () => {
    expect(DESIGN_SERVICES.map((service) => service.title)).toEqual([
      "Custom Logo Design", "Professional Photo Editing", "Social Media Post Design",
      "Advertisement Design", "Promotional Ad Design",
    ]);
    for (const service of DESIGN_SERVICES) {
      expect(buildPortfolioChatInstructions()).toContain(`${service.title}: ${service.description}`);
    }
  });
});