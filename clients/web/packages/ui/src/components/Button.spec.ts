import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import Button from "./Button.vue";

describe("Button", () => {
	it("renders slot content", () => {
		const wrapper = mount(Button, { slots: { default: "Click me" } });
		expect(wrapper.text()).toBe("Click me");
	});

	it("is a <button> element", () => {
		const wrapper = mount(Button);
		expect(wrapper.element.tagName).toBe("BUTTON");
	});

	it("defaults type to button", () => {
		const wrapper = mount(Button);
		expect(wrapper.attributes("type")).toBe("button");
	});

	it("accepts type=submit", () => {
		const wrapper = mount(Button, { props: { type: "submit" } });
		expect(wrapper.attributes("type")).toBe("submit");
	});

	it("accepts type=reset", () => {
		const wrapper = mount(Button, { props: { type: "reset" } });
		expect(wrapper.attributes("type")).toBe("reset");
	});

	it("applies default variant class", () => {
		const wrapper = mount(Button);
		expect(wrapper.classes()).toContain("btn--default");
	});

	it("applies ghost variant class", () => {
		const wrapper = mount(Button, { props: { variant: "ghost" } });
		expect(wrapper.classes()).toContain("btn--ghost");
	});

	it("applies outline variant class", () => {
		const wrapper = mount(Button, { props: { variant: "outline" } });
		expect(wrapper.classes()).toContain("btn--outline");
	});

	it("applies default size class", () => {
		const wrapper = mount(Button);
		expect(wrapper.classes()).toContain("btn-size--default");
	});

	it("applies sm size class", () => {
		const wrapper = mount(Button, { props: { size: "sm" } });
		expect(wrapper.classes()).toContain("btn-size--sm");
	});

	it("applies lg size class", () => {
		const wrapper = mount(Button, { props: { size: "lg" } });
		expect(wrapper.classes()).toContain("btn-size--lg");
	});

	it("applies icon size class", () => {
		const wrapper = mount(Button, { props: { size: "icon" } });
		expect(wrapper.classes()).toContain("btn-size--icon");
	});

	it("passes through attrs like aria-label", () => {
		const wrapper = mount(Button, { attrs: { "aria-label": "Close" } });
		expect(wrapper.attributes("aria-label")).toBe("Close");
	});

	it("can be disabled", () => {
		const wrapper = mount(Button, { attrs: { disabled: true } });
		expect((wrapper.element as HTMLButtonElement).disabled).toBe(true);
	});

	it("emits click event", async () => {
		const wrapper = mount(Button);
		await wrapper.trigger("click");
		expect(wrapper.emitted("click")).toHaveLength(1);
	});
});
