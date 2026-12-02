import app from "./app";
import { getJwtSecret } from "./config/env";

const PORT = 5000;

getJwtSecret();

app.listen(PORT, () => {
  console.log(`server running on http://localhost:${PORT}`);
});
