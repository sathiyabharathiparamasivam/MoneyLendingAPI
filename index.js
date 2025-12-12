const express = require("express");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const cors = require("cors");


const app = express();
const port = 3000;

app.use(express.json());

app.use(cors());

const SECRET = "mysecret";
const REFRESH_SECRET = "myrefreshsecret";
let refreshTokens = [];

// Dummy user
const users = [
  { id: 3, username: "nithya1", password: bcrypt.hashSync("dedededede", 10) },
  { id: 1, username: "sathiya", password: bcrypt.hashSync("mypassword", 10) },
  { id: 2, username: "nithya", password: bcrypt.hashSync("mypassword", 10) },
  { id: 4, username: "ithya", password: bcrypt.hashSync("mypassword", 10) } // fixed
];


// Generate tokens
function generateAccessToken(user) {
  return jwt.sign({ id: user.id, username: user.username }, SECRET, { expiresIn: "15m" });
}
function generateRefreshToken(user) {
  return jwt.sign({ id: user.id, username: user.username }, REFRESH_SECRET, { expiresIn: "7d" });
}

// Routes
app.get("/", (req, res) => {
  res.send("Hello");
});

app.post("/login", (req, res) => {
  debugger;
  const { username, password } = req.body;
  const user = users.find(u => u.username === username);
  console.log(user.id);
  if (!user || !bcrypt.compareSync(password, user.password)) {
    return res.status(401).json({ error: "Invalid credentials" });
  }
  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);
  refreshTokens.push(refreshToken);
  res.json({ accessToken, refreshToken });
});

app.post("/refresh", (req, res) => {
  const { token } = req.body;
  if (!token || !refreshTokens.includes(token)) return res.sendStatus(403);
  jwt.verify(token, REFRESH_SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    const accessToken = generateAccessToken(user);
    res.json({ accessToken });
  });
});

app.get("/me", authenticateToken, (req, res) => {
  res.json({ id: req.user.id, username: req.user.username });
});

// Middleware
function authenticateToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];
  if (!token) return res.sendStatus(401);
  jwt.verify(token, SECRET, (err, user) => {
    if (err) return res.sendStatus(403);

    req.user = user;
    next();
  });
}

app.listen(port, () => console.log(`Server running on http://localhost:${port}`));
