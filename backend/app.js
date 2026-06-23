const express = require("express");
const app = express();
const port = 3000;

app.use(express.json());
app.use(express.static("../frontend"));

const apiRouter = require("./routes/api");
app.use("/api", apiRouter);

app.listen(port, () => {
    console.log(`Сервер работает!!!! На порту: ${port}`);
});