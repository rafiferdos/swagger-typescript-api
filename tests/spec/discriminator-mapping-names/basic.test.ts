import { expect, test } from "vitest";
import { generateApi } from "../../../src/index.js";

test("a mapping can use the name of a schema", async () => {
  const pet = (name: string) => ({
    type: "object",
    required: ["kind"],
    properties: { kind: { type: "string" }, [name]: { type: "number" } },
  });
  const { files } = await generateApi({
    fileName: "schema",
    spec: {
      openapi: "3.0.3",
      info: { title: "Mapping names", version: "1.0.0" },
      paths: {},
      components: {
        schemas: {
          Cat: pet("lives"),
          Dog: pet("weight"),
          Pet: {
            oneOf: [
              { $ref: "#/components/schemas/Cat" },
              { $ref: "#/components/schemas/Dog" },
            ],
            discriminator: {
              propertyName: "kind",
              mapping: { cat: "#/components/schemas/Cat", dog: "Dog" },
            },
          },
        },
      },
    },
    output: false,
    silent: true,
    generateClient: false,
  });
  const content = (files[0]?.fileContent ?? "").replace(/\s+/g, " ");

  expect(content).toContain(
    'type Pet = | ({ kind: "cat"; } & Cat) | ({ kind: "dog"; } & Dog);',
  );
});
