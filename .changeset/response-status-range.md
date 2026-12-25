---
"swagger-typescript-api": patch
---

Treat a `2XX` response as a success. Clients previously typed its body as `any` and listed it as an error, because only the lower-case `2xx` was recognised.
