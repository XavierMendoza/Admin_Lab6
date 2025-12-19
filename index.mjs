import 'dotenv/config'; // Load environment variables first
import express from "express";
import mysql from "mysql2/promise";
import path from "path";
import { fileURLToPath } from "url";

const app = express();


/* Fix __dirname for ES modules */
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/* Middleware */
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

/* View engine */
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  connectionLimit: 10
});

/* HOME */
app.get("/", (req, res) => {
  res.render("index");
});

/* ================= AUTHORS ================= */

/* Add Author (form) */
app.get("/author/new", (req, res) => {
  res.render("newAuthor");
});

/* Add Author (submit) */
app.post("/author/new", async (req, res) => {
  const sql = `
    INSERT INTO q_authors
    (firstName, lastName, dob, dod, sex, profession, country, portrait, biography)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;
  const params = [
    req.body.fName,
    req.body.lName,
    req.body.dob,
    req.body.dod,
    req.body.sex,
    req.body.profession,
    req.body.country,
    req.body.portrait,
    req.body.biography
  ];
  await pool.query(sql, params);
  res.render("newAuthor", { message: "Author added!" });
});

/* List Authors */
app.get("/authors", async (req, res) => {
  const [rows] = await pool.query(
    "SELECT * FROM q_authors ORDER BY lastName"
  );
  res.render("authorList", { authors: rows });
});

/* Edit Author (form) */
app.get("/author/edit", async (req, res) => {
  const [rows] = await pool.query(
    `SELECT *, DATE_FORMAT(dob,'%Y-%m-%d') dobISO,
            DATE_FORMAT(dod,'%Y-%m-%d') dodISO
     FROM q_authors WHERE authorId = ?`,
    [req.query.authorId]
  );
  res.render("editAuthor", { authorInfo: rows });
});

/* Edit Author (submit) */
app.post("/author/edit", async (req, res) => {
  const sql = `
    UPDATE q_authors
    SET firstName=?, lastName=?, dob=?, dod=?, sex=?, profession=?,
        country=?, portrait=?, biography=?
    WHERE authorId=?
  `;
  const params = [
    req.body.fName,
    req.body.lName,
    req.body.dob,
    req.body.dod,
    req.body.sex,
    req.body.profession,
    req.body.country,
    req.body.portrait,
    req.body.biography,
    req.body.authorId
  ];
  await pool.query(sql, params);
  res.redirect("/authors");
});

/* Delete Author */
app.get("/author/delete", async (req, res) => {
  await pool.query("DELETE FROM q_authors WHERE authorId=?", [
    req.query.authorId
  ]);
  res.redirect("/authors");
});

/* ================= QUOTES ================= */

/* Add Quote (form) */
app.get("/quote/new", async (req, res) => {
  const [authors] = await pool.query(
    "SELECT authorId, firstName, lastName FROM q_authors ORDER BY lastName"
  );
  const [categories] = await pool.query(
    "SELECT DISTINCT category FROM q_quotes"
  );
  res.render("newQuote", { authors, categories });
});

/* Add Quote (submit) */
app.post("/quote/new", async (req, res) => {
  const sql = `
    INSERT INTO q_quotes (quote, authorId, category, likes)
    VALUES (?, ?, ?, ?)
  `;
  await pool.query(sql, [
    req.body.quote,
    req.body.authorId,
    req.body.category,
    req.body.likes
  ]);
  res.redirect("/quotes");
});

/* List Quotes */
app.get("/quotes", async (req, res) => {
  const [rows] = await pool.query(`
    SELECT q.quoteId, q.quote, q.category, q.likes,
           a.firstName, a.lastName
    FROM q_quotes q
    JOIN q_authors a ON q.authorId = a.authorId
    ORDER BY q.quoteId
  `);
  res.render("quoteList", { quotes: rows });
});

/* Edit Quote (form) */
app.get("/quote/edit", async (req, res) => {
  const [quote] = await pool.query(
    "SELECT * FROM q_quotes WHERE quoteId=?",
    [req.query.quoteId]
  );
  const [authors] = await pool.query(
    "SELECT authorId, firstName, lastName FROM q_authors"
  );
  const [categories] = await pool.query(
    "SELECT DISTINCT category FROM q_quotes"
  );
  res.render("editQuote", { quote, authors, categories });
});

/* Edit Quote (submit) */
app.post("/quote/edit", async (req, res) => {
  const sql = `
    UPDATE q_quotes
    SET quote=?, authorId=?, category=?, likes=?
    WHERE quoteId=?
  `;
  await pool.query(sql, [
    req.body.quote,
    req.body.authorId,
    req.body.category,
    req.body.likes,
    req.body.quoteId
  ]);
  res.redirect("/quotes");
});

/* Delete Quote */
app.get("/quote/delete", async (req, res) => {
  await pool.query("DELETE FROM q_quotes WHERE quoteId=?", [
    req.query.quoteId
  ]);
  res.redirect("/quotes");
});


app.get("/dbTest", async(req, res) => {
   try {
        let sql = "SELECT * FROM q_authors";
        const [rows] = await pool.query(sql);
        res.send(rows);
    } catch (err) {
        console.error("Database error:", err);
        res.status(500).send("Database error");
    }
});//dbTest

app.listen(3000, ()=>{
    console.log("Express server running")
})
