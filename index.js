const express = require("express");
const cors = require("cors");
require("dotenv").config();
const supabase = require("./supabase");

const app = express();
app.use(cors());
app.use(express.json());

const TECH_TEAM_KEY = process.env.TECH_TEAM_KEY;

// Middleware to restrict modifications to Tech team
function techTeamAuth(req, res, next) {
  const apiKey = req.headers["x-api-key"];
  if (apiKey !== TECH_TEAM_KEY) {
    return res.status(403).json({ error: "Forbidden: Tech team only" });
  }
  next();
}

app.post("/questions", techTeamAuth, async (req, res) => {
  try {
    const { question_text, question_format, options, answer_pattern, difficulty_tag, subject, explain } = req.body;
    const { data, error } = await supabase
      .from("questions")
      .insert([{ question_text, question_format, options, answer_pattern, difficulty_tag, subject, explain }])
      .select();
    if (error) throw error;
    res.status(201).json(data[0]);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.get("/questions", async (req, res) => {
  try {
    const { format, difficulty, subject, category } = req.query;

    let query = supabase.from("questions").select("*");

    if (format) query = query.eq("question_format", format);
    if (difficulty) query = query.eq("difficulty_tag", difficulty);
    if (subject) query = query.eq("subject", subject);
    // category can be added as extra filter if needed

    const { data, error } = await query;
    if (error) throw error;
    res.json(data);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});




app.get("/questions/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { data, error } = await supabase
      .from("questions")
      .select("*")
      .eq("id", id)
      .single();
    if (error) throw error;
    res.json(data);
  } catch (err) {
    res.status(404).json({ error: "Question not found" });
  }
});


app.put("/questions/:id", techTeamAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    const { data, error } = await supabase
      .from("questions")
      .update(updates)
      .eq("id", id)
      .select();
    if (error) throw error;
    res.json(data[0]);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete("/questions/:id", techTeamAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { data, error } = await supabase
      .from("questions")
      .delete()
      .eq("id", id)
      .select();
    if (error) throw error;
    res.json({ message: "Question deleted", data: data[0] });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});


const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
