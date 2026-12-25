import { expect, test } from "vitest";
import { generateApi } from "../../../src/index.js";

const generate = async (
  names: string[],
  options: { extractRequestParams?: boolean } = {},
) => {
  const { files } = await generateApi({
    fileName: "schema",
    spec: {
      openapi: "3.0.3",
      info: { title: "Reserved words", version: "1.0.0" },
      paths: {
        [`/${names.map((name) => `{${name}}`).join("/")}`]: {
          get: {
            operationId: "getItem",
            parameters: names.map((name) => ({
              name,
              in: "path",
              required: true,
              schema: { type: "string" },
            })),
            responses: { "200": { description: "ok" } },
          },
        },
      },
    },
    output: false,
    silent: true,
    ...options,
  });
  return (files[0]?.fileContent ?? "").replace(/\s+/g, " ");
};

test("reserved words are not used as argument names", async () => {
  const content = await generate(["default", "class", "id"]);

  expect(content).toContain(
    "getItem: ( paramDefault: string, paramClass: string, id: string, params: RequestParams = {}, ) =>",
  );
  expect(content).toContain("path: `/${paramDefault}/${paramClass}/${id}`");
});

test("extracted request params use the same names", async () => {
  const content = await generate(["default"], { extractRequestParams: true });

  expect(content).toContain(
    "export interface GetItemParams { paramDefault: string; }",
  );
  expect(content).toContain("getItem: ({ paramDefault }: GetItemParams,");
  expect(content).toContain("path: `/${paramDefault}`");
});

test("contextual keywords stay as they are", async () => {
  const content = await generate(["type", "of", "from"]);

  expect(content).toContain("path: `/${type}/${of}/${from}`");
});
