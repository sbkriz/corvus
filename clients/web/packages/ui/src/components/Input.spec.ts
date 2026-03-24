import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import Input from "./Input.vue";

describe("Input", () => {
	it("is an <input> element", () => {
		const wrapper = mount(Input);
		expect(wrapper.element.tagName).toBe("INPUT");
	});

	it("defaults type to text", () => {
		const wrapper = mount(Input);
		expect(wrapper.attributes("type")).toBe("text");
	});

	it("accepts custom type email", () => {
		const wrapper = mount(Input, { props: { type: "email" } });
		expect(wrapper.attributes("type")).toBe("email");
	});

	it("accepts custom type password", () => {
		const wrapper = mount(Input, { props: { type: "password" } });
		expect(wrapper.attributes("type")).toBe("password");
	});

	it("renders placeholder", () => {
		const wrapper = mount(Input, { props: { placeholder: "Enter text" } });
		expect(wrapper.attributes("placeholder")).toBe("Enter text");
	});

	it("binds modelValue", () => {
		const wrapper = mount(Input, { props: { modelValue: "hello" } });
		expect((wrapper.element as HTMLInputElement).value).toBe("hello");
	});

	it("emits update:modelValue on input", async () => {
		const wrapper = mount(Input, { props: { modelValue: "" } });
		await wrapper.setValue("world");
		expect(wrapper.emitted("update:modelValue")).toBeTruthy();
		const emitted = wrapper.emitted("update:modelValue") as string[][];
		expect(emitted[emitted.length - 1][0]).toBe("world");
	});

	it("passes through attrs like aria-label", () => {
		const wrapper = mount(Input, { attrs: { "aria-label": "Search" } });
		expect(wrapper.attributes("aria-label")).toBe("Search");
	});

	it("passes through id attr", () => {
		const wrapper = mount(Input, { attrs: { id: "my-input" } });
		expect(wrapper.attributes("id")).toBe("my-input");
	});

	it("can be disabled", () => {
		const wrapper = mount(Input, { attrs: { disabled: true } });
		expect((wrapper.element as HTMLInputElement).disabled).toBe(true);
	});

	it("has form-input class", () => {
		const wrapper = mount(Input);
		expect(wrapper.classes()).toContain("form-input");
	});

	it("passes through aria-describedby", () => {
		const wrapper = mount(Input, {
			attrs: { "aria-describedby": "help-text" },
		});
		expect(wrapper.attributes("aria-describedby")).toBe("help-text");
	});

	it("passes through aria-invalid", () => {
		const wrapper = mount(Input, { attrs: { "aria-invalid": "true" } });
		expect(wrapper.attributes("aria-invalid")).toBe("true");
	});
});
