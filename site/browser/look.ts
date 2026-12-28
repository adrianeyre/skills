// Runs in the head, before anything is drawn, so a page never shows in the
// wrong colours first.
import { applyPreferences } from "./preferences.ts";

applyPreferences();
