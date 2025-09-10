import "./utils/env.ts"; // ensure .env is loaded & validated
import { env } from "./utils/env.ts";
import app from "./index.ts"; // NOTE: explicit filename

const port = Number(env.PORT || 4000);
app.listen(port, () => {
  console.log(`API listening on http://localhost:${port}`);
});
