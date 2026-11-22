// Pages load on demand in the app; tests render them synchronously, so load them all first.
import { preload } from "./server";

await preload();
