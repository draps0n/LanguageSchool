import express from "express";
import cors from "cors";
import { connectDB } from "./db/database.ts";
import { initializeRoles } from "./config/roles.ts";
import verifyJWT from "./middlewares/verifyJWTMiddleware.ts";
import cookieParser from "cookie-parser";

const app = express();
const port = process.env.PORT || 5000;

// Funkcja startująca serwer
const startServer = async () => {
  try {
    // Połącz się z bazą danych
    await connectDB();

    // Inicjalizuj role
    await initializeRoles();

    // Pobierz routy
    const { default: authRoutes } = await import("./routes/authRoutes.ts");
    const { default: languageRoutes } =
      await import("./routes/languageRoutes.ts");
    const { default: roleRoutes } = await import("./routes/roleRoutes.ts");
    const { default: levelRoutes } = await import("./routes/levelRoutes.ts");
    const { default: applicationStateRoutes } =
      await import("./routes/applicationStateRoutes.ts");
    const { default: groupRoutes } = await import("./routes/groupRoutes.ts");
    const { default: applicationRoutes } =
      await import("./routes/applicationRoutes.ts");
    const { default: teacherRoutes } =
      await import("./routes/teacherRoutes.ts");
    const { default: userRoutes } = await import("./routes/userRoutes.ts");

    // Ustaw middleware do obsługi formularzy
    app.use(express.urlencoded({ extended: true }));

    // Middleware do obsługi CORS
    app.use(
      cors({
        origin: "http://localhost:3000",
        credentials: true,
      })
    );

    // Ustaw middleware do obsługi JSON
    app.use(express.json());
    app.use((req, res, next) => {
      req.body ??= {};
      next();
    });

    // Ustaw middleware do obsługi cookie
    app.use(cookieParser());

    // Ustaw routy przed weryfikacją JWT
    app.use("/auth", authRoutes);

    // Jeden route bez weryfikacji JWT, reszta z weryfikacją JWT
    app.use("/languages", languageRoutes);

    // Ustaw middleware do weryfikacji JWT
    app.use(verifyJWT);

    // Ustaw routy po weryfikacji JWT
    app.use("/roles", roleRoutes);
    app.use("/levels", levelRoutes);
    app.use("/applicationStates", applicationStateRoutes);
    app.use("/groups", groupRoutes);
    app.use("/applications", applicationRoutes);
    app.use("/teachers", teacherRoutes);
    app.use("/users", userRoutes);

    // Nasłuchuj na porcie
    app.listen(port, () => {
      console.log(`Server is running on port http://localhost:${port}`);
    });
  } catch (error) {
    console.error("Error starting server:", error);
  }
};

// Uruchom serwer
startServer();
