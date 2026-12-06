var express = require("express");
var router = express.Router();

const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

router.get("/:id", async function (req, res) {
  try {
    const id = Number(req.params.id);

    const question = await prisma.question.findUnique({
      where: { id: id }
    });

    if (!question) {
      return res.status(404).send("質問が見つかりません");
    }

    // 権限チェック
    if (!req.session.userId ||
        question.userId !== req.session.userId) {
      return res.status(403).send("編集する権限がありません");
    }

    res.render("update", { question });

  } catch (error) {
    console.error(error);
    res.status(500).send("Error fetching question");
  }
});

router.post("/:id", async function (req, res) {
  try {
    const id = Number(req.params.id);

    const question = await prisma.question.findUnique({
      where: { id: id }
    });

    if (!question) {
      return res.status(404).send("質問が見つかりません");
    }

    // 権限チェック
    if (!req.session.userId ||
        question.userId !== req.session.userId) {
      return res.status(403).send("編集する権限がありません");
    }

    await prisma.question.update({
      where: { id: id },
      data: {
        title: req.body.title,
        question: req.body.question,
        category: req.body.category
      }
    });

    res.redirect("/");

  } catch (error) {
    console.error(error);
    res.status(500).send("Error updating question");
  }
});

module.exports = router;
