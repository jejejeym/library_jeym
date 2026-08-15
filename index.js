/*
  MIT License
  Copyright (c) 2025 Christian I. Cabrera || XianFire Framework
  Mindoro State University - Philippines
*/

import express from "express";
import path from "path";
import session from "express-session";
import flash from "connect-flash";
import router from "./routes/index.js";
import fs from "fs";
import hbs from "hbs";
import { fileURLToPath } from "url";
import { dirname } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// ✅ Middleware setup
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(process.cwd(), "public")));

app.use(
  session({
    secret: "xianfire-secret-key",
    resave: false,
    saveUninitialized: false,
  })
);
app.use(flash());

// ✅ Register all Handlebars helpers here (works with .xian views)
hbs.registerHelper("eq", (a, b) => a === b);
hbs.registerHelper("neq", (a, b) => a !== b);
hbs.registerHelper("lt", (a, b) => a < b);
hbs.registerHelper("gt", (a, b) => a > b);
hbs.registerHelper("lte", (a, b) => a <= b);
hbs.registerHelper("gte", (a, b) => a >= b);
hbs.registerHelper("and", (a, b) => a && b);
hbs.registerHelper("or", (a, b) => a || b);
hbs.registerHelper("not", (a) => !a);

// ✅ Flash messages
app.use((req, res, next) => {
  res.locals.success_msg = req.flash("success_msg");
  res.locals.error_msg = req.flash("error_msg");
  next();
});

// ✅ View engine setup
app.engine("xian", hbs.__express);
app.set("view engine", "xian");
app.set("views", path.join(__dirname, "views"));

// ✅ Load partials automatically
const partialsDir = path.join(__dirname, "views/partials");
fs.readdir(partialsDir, (err, files) => {
  if (err) {
    console.error("❌ Could not read partials directory:", err);
    return;
  }

  files
    .filter((file) => file.endsWith(".xian"))
    .forEach((file) => {
      const partialName = file.replace(".xian", "");
      const fullPath = path.join(partialsDir, file);

      fs.readFile(fullPath, "utf8", (err, content) => {
        if (err) {
          console.error(`❌ Failed to read partial: ${file}`, err);
          return;
        }
        hbs.registerPartial(partialName, content);
      });
    });
});

// ✅ Router
app.use("/", router);

// ✅ Run server
if (!process.env.ELECTRON) {
  app.listen(PORT, () =>
    console.log(`🔥 XianFire running at http://localhost:${PORT}`)
  );
}

export default app;
