import { expect, test } from "vitest";
import { generateApi } from "../../../src/index.js";

const json = (type: string) => ({
  description: "",
  content: { "application/json": { schema: { type } } },
});

const generate = async (responses: Record<string, unknown>) => {
  const { files } = await generateApi({
    fileName: "schema",
    spec: {
      openapi: "3.0.3",
      info: { title: "Status ranges", version: "1.0.0" },
      paths: { "/item": { get: { operationId: "getItem", responses } } },
    },
    output: false,
    silent: true,
  });
  return files[0]?.fileContent ?? "";
};

test.each(["2XX", "2xx"])("a %s response is a success", async (range) => {
  const content = await generate({
    [range]: json("string"),
    "4XX": json("number"),
  });

  expect(content).toContain("this.request<string, number>({");
  expect(content).toContain('format: "json"');
});
