import { getRequestSite, SITES } from "@/config/sites";
import { describe, expect, test } from "bun:test";

describe("site por domínio", () => {
    test("usa thelittlef só para os hosts dele", () => {
        for (const hostname of ["thelittlef.com", "api.thelittlef.com", "f.thelittlef.com", "API.TheLittleF.com"]) {
            expect(getRequestSite({ hostname }), hostname).toBe(SITES.thelittlef);
        }
        for (const hostname of ["api.feridinha.com", "feridinha-api", "localhost", "notthelittlef.com", undefined]) {
            expect(getRequestSite({ hostname }), String(hostname)).toBe(SITES.feridinha);
        }
    });

    test("troca só o domínio das URLs configuradas", () => {
        expect(SITES.thelittlef.toSiteUrl("https://api.feridinha.com/login/twitch/callback")).toBe(
            "https://api.thelittlef.com/login/twitch/callback",
        );
        expect(SITES.thelittlef.toSiteUrl("http://localhost:9999/f/")).toBe("http://localhost:9999/f/");
    });
});
