<<<<<<< HEAD

=======
>>>>>>> e71f2d603240980f8593e1ebe3531e3c09bd4136
import dotenv from "dotenv";
dotenv.config();

import app from "./app.js";
import connectdb from "./config/db.js";

const PORT = process.env.PORT || 5000;

const startServer = async () => {

    try {

        await connectdb();

        app.listen(PORT, () => {

            console.log(`Server running on port ${PORT}`);

        });

    } catch (error) {

        console.log("Server startup failed:", error.message);

        process.exit(1);

    }

};

startServer();