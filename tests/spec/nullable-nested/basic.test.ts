import { expect, test } from "vitest";
import { generateApi } from "../../../src/index.js";

const generate = async (openapi: string, schemas: Record<string, unknown>) => {
  const { files } = await generateApi({
    fileName: "schema",
    spec: {
      openapi,
      info: { title: "Nested null", version: "1.0.0" },
      paths: {},
      components: { schemas },
    },
    output: false,
    silent: true,
    generateClient: false,
  });
  return (files[0]?.fileContent ?? "").replace(/\s+/g, " ");
};

test("keeps null when the items or values are nullable too", async () => {
  const names = { type: "string", nullable: true };
  const content = await generate("3.0.3", {
    List: { type: "array", nullable: true, items: names },
    Dictionary: { type: "object", nullable: true, additionalProperties: names },
    Holder: {
      type: "object",
      properties: {
        list: { type: "array", nullable: true, items: names },
        dictionary: {
          type: "object",
          nullable: true,
          additionalProperties: names,
        },
        choice: { nullable: true, oneOf: [names, { type: "number" }] },
      },
    },
  });

  expect(content).toContain("type List = (string | null)[] | null;");
  expect(content).toContain(
    "type Dictionary = Record<string, string | null> | null;",
  );
  expect(content).toContain("list?: (string | null)[] | null;");
  expect(content).toContain(
    "dictionary?: Record<string, string | null> | null;",
  );
  expect(content).toContain("choice?: string | null | number;");
});

test("keeps null for a dictionary", async () => {
  const labels = {
    type: "object",
    nullable: true,
    additionalProperties: { type: "string" },
  };
  const content = await generate("3.0.3", {
    Labels: labels,
    LabelList: { type: "array", items: labels },
  });

  expect(content).toContain("type Labels = Record<string, string> | null;");
  expect(content).toContain(
    "type LabelList = (Record<string, string> | null)[];",
  );
});

test("keeps null for an OpenAPI 3.1 object with properties", async () => {
  const profile = {
    type: ["object", "null"],
    properties: { name: { type: "string" } },
  };
  const content = await generate("3.1.0", {
    Profile: profile,
    User: { type: "object", properties: { profile } },
  });

  expect(content).toContain("type Profile = { name?: string; } | null;");
  expect(content).toContain("profile?: { name?: string; } | null;");
});
