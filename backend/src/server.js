require("dotenv").config();

const app = require("./app");

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
    console.log(`Whole Steakhouse API running on port ${PORT}`);
    console.log("Server is listening...");
});

server.on("close", () => {
    console.log("Server has been closed.");
});

server.on("error", (error) => {
    console.error("Server error:", error);
});