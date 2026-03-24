import { describe, expect, it } from "vitest";
import {
	detectDeploymentProvider,
	getEnv,
	getPortFromUrl,
	normalizeHttpUrl,
	PORTS,
	resolveSiteUrl,
} from "./env.mjs";

// ---------------------------------------------------------------------------
// detectDeploymentProvider
// ---------------------------------------------------------------------------
describe("detectDeploymentProvider", () => {
	it("returns cloudflare when CF_PAGES is set", () => {
		expect(detectDeploymentProvider({ CF_PAGES: "1" })).toBe("cloudflare");
	});

	it("returns cloudflare when CF_PAGES_URL is set", () => {
		expect(
			detectDeploymentProvider({ CF_PAGES_URL: "https://abc.pages.dev" }),
		).toBe("cloudflare");
	});

	it("returns vercel when VERCEL is set", () => {
		expect(detectDeploymentProvider({ VERCEL: "1" })).toBe("vercel");
	});

	it("returns vercel when VERCEL_URL is set", () => {
		expect(detectDeploymentProvider({ VERCEL_URL: "my-app.vercel.app" })).toBe(
			"vercel",
		);
	});

	it("returns netlify when NETLIFY is set", () => {
		expect(detectDeploymentProvider({ NETLIFY: "true" })).toBe("netlify");
	});

	it("returns netlify when URL is set", () => {
		expect(
			detectDeploymentProvider({ URL: "https://my-site.netlify.app" }),
		).toBe("netlify");
	});

	it("returns netlify when DEPLOY_URL is set", () => {
		expect(
			detectDeploymentProvider({
				DEPLOY_URL: "https://deploy-preview.netlify.app",
			}),
		).toBe("netlify");
	});

	it("returns local for empty env", () => {
		expect(detectDeploymentProvider({})).toBe("local");
	});

	it("returns local when called with no arguments", () => {
		expect(detectDeploymentProvider()).toBe("local");
	});

	it("prioritises cloudflare over vercel and netlify", () => {
		expect(
			detectDeploymentProvider({ CF_PAGES: "1", VERCEL: "1", NETLIFY: "true" }),
		).toBe("cloudflare");
	});
});

// ---------------------------------------------------------------------------
// getEnv
// ---------------------------------------------------------------------------
describe("getEnv", () => {
	it("reads an unprefixed key", () => {
		expect(getEnv({ SITE_URL: "https://example.com" }, "SITE_URL")).toBe(
			"https://example.com",
		);
	});

	it("reads a PUBLIC_ prefixed key", () => {
		expect(
			getEnv({ PUBLIC_SITE_URL: "https://pub.example.com" }, "SITE_URL"),
		).toBe("https://pub.example.com");
	});

	it("reads a VITE_ prefixed key", () => {
		expect(
			getEnv({ VITE_SITE_URL: "https://vite.example.com" }, "SITE_URL"),
		).toBe("https://vite.example.com");
	});

	it("returns unprefixed over PUBLIC_ and VITE_", () => {
		expect(
			getEnv(
				{
					SITE_URL: "unprefixed",
					PUBLIC_SITE_URL: "public",
					VITE_SITE_URL: "vite",
				},
				"SITE_URL",
			),
		).toBe("unprefixed");
	});

	it("returns undefined for a missing key", () => {
		expect(getEnv({}, "MISSING")).toBeUndefined();
	});

	it("treats empty string as missing", () => {
		expect(getEnv({ FOO: "" }, "FOO")).toBeUndefined();
	});

	it("treats whitespace-only string as missing", () => {
		expect(getEnv({ FOO: "   " }, "FOO")).toBeUndefined();
	});

	it("trims whitespace from values", () => {
		expect(getEnv({ FOO: "  bar  " }, "FOO")).toBe("bar");
	});

	it("supports custom prefixes", () => {
		expect(getEnv({ NEXT_PUBLIC_API: "val" }, "API", ["NEXT_PUBLIC_"])).toBe(
			"val",
		);
	});
});

// ---------------------------------------------------------------------------
// normalizeHttpUrl
// ---------------------------------------------------------------------------
describe("normalizeHttpUrl", () => {
	it("passes through a valid https URL", () => {
		expect(normalizeHttpUrl("https://example.com")).toBe("https://example.com");
	});

	it("passes through a valid http URL", () => {
		expect(normalizeHttpUrl("http://example.com")).toBe("http://example.com");
	});

	it("adds https:// when protocol is missing", () => {
		expect(normalizeHttpUrl("example.com")).toBe("https://example.com");
	});

	it("strips trailing slash", () => {
		expect(normalizeHttpUrl("https://example.com/")).toBe(
			"https://example.com",
		);
	});

	it("preserves path", () => {
		expect(normalizeHttpUrl("https://example.com/docs")).toBe(
			"https://example.com/docs",
		);
	});

	it("preserves port", () => {
		expect(normalizeHttpUrl("http://localhost:3000")).toBe(
			"http://localhost:3000",
		);
	});

	it("trims whitespace", () => {
		expect(normalizeHttpUrl("  https://example.com  ")).toBe(
			"https://example.com",
		);
	});

	it("prepends https to ftp-like input", () => {
		expect(normalizeHttpUrl("ftp.example.com")).toBe("https://ftp.example.com");
	});

	// biome-ignore lint: testing security validation for javascript protocol
	it("throws for javascript: protocol", () => {
		expect(() => normalizeHttpUrl("javascript:alert(1)")).toThrow(
			"Invalid URL",
		);
	});

	it("throws for data: protocol", () => {
		expect(() => normalizeHttpUrl("data:text/html,<h1>Hi</h1>")).toThrow(
			"Invalid URL",
		);
	});
});

// ---------------------------------------------------------------------------
// resolveSiteUrl
// ---------------------------------------------------------------------------
describe("resolveSiteUrl", () => {
	it("returns explicit primary key when set", () => {
		const result = resolveSiteUrl({
			env: { DOCS_URL: "https://docs.example.com" },
			primaryKey: "DOCS_URL",
			localDefault: "http://localhost:4321",
			productionDefault: "https://docs.prod.com",
		});
		expect(result).toBe("https://docs.example.com");
	});

	it("falls back to provider key", () => {
		const result = resolveSiteUrl({
			env: { CF_PAGES: "1", CF_PAGES_URL: "https://abc.pages.dev" },
			primaryKey: "DOCS_URL",
			localDefault: "http://localhost:4321",
			productionDefault: "https://docs.prod.com",
			providerKeys: { cloudflare: "CF_PAGES_URL" },
		});
		expect(result).toBe("https://abc.pages.dev");
	});

	it("falls back to generic SITE_URL", () => {
		const result = resolveSiteUrl({
			env: { SITE_URL: "https://generic.example.com" },
			primaryKey: "DOCS_URL",
			localDefault: "http://localhost:4321",
			productionDefault: "https://docs.prod.com",
		});
		expect(result).toBe("https://generic.example.com");
	});

	it("returns localDefault when nothing is set", () => {
		const result = resolveSiteUrl({
			env: {},
			primaryKey: "DOCS_URL",
			localDefault: "http://localhost:4321",
			productionDefault: "https://docs.prod.com",
		});
		expect(result).toBe("http://localhost:4321");
	});

	it("returns productionDefault when isProdLike is true", () => {
		const result = resolveSiteUrl({
			env: {},
			primaryKey: "DOCS_URL",
			localDefault: "http://localhost:4321",
			productionDefault: "https://docs.prod.com",
			isProdLike: true,
		});
		expect(result).toBe("https://docs.prod.com");
	});

	it("normalizes the resolved URL", () => {
		const result = resolveSiteUrl({
			env: { DOCS_URL: "docs.example.com/" },
			primaryKey: "DOCS_URL",
			localDefault: "http://localhost:4321",
			productionDefault: "https://docs.prod.com",
		});
		expect(result).toBe("https://docs.example.com");
	});

	it("reads PUBLIC_ prefixed primary key", () => {
		const result = resolveSiteUrl({
			env: { PUBLIC_DOCS_URL: "https://pub-docs.example.com" },
			primaryKey: "DOCS_URL",
			localDefault: "http://localhost:4321",
			productionDefault: "https://docs.prod.com",
		});
		expect(result).toBe("https://pub-docs.example.com");
	});
});

// ---------------------------------------------------------------------------
// getPortFromUrl
// ---------------------------------------------------------------------------
describe("getPortFromUrl", () => {
	it("extracts port from URL", () => {
		expect(getPortFromUrl("http://localhost:3000", 8080)).toBe(3000);
	});

	it("returns fallback when no port in URL", () => {
		expect(getPortFromUrl("https://example.com", 8080)).toBe(8080);
	});

	it("returns fallback for port 443 (URL API normalizes default ports)", () => {
		expect(getPortFromUrl("https://example.com:443", 8080)).toBe(8080);
	});
});

// ---------------------------------------------------------------------------
// PORTS
// ---------------------------------------------------------------------------
describe("PORTS", () => {
	it("MARKETING is 9988", () => {
		expect(PORTS.MARKETING).toBe(9988);
	});

	it("DOCS is 4321", () => {
		expect(PORTS.DOCS).toBe(4321);
	});

	it("CHAT is 4323", () => {
		expect(PORTS.CHAT).toBe(4323);
	});
});
