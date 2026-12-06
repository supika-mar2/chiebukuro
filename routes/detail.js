var express = require("express");
var router = express.Router();

const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

router.get("/:id", async function (req, res) {
  try {
    const id = Number(req.params.id);

    const question = await prisma.question.findUnique({
      where: { id: id },
      include: {
        answers: {
          include: {
            likes: true
          }
        }
      }
    });

    if (!question) {
      return res.status(404).send("質問が見つかりません");
    }

    res.render("detail", { question: question });

  } catch (error) {
    console.error(error);
    res.status(500).send("Error fetching data");
  }
});

router.post("/status/:id", async function (req, res) {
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
      return res.status(403).send("変更する権限がありません");
    }

    await prisma.question.update({
      where: { id: id },
      data: {
        resolved: !question.resolved,
        bestAnswerId: question.resolved
          ? null
          : question.bestAnswerId
      }
    });

    res.redirect("/detail/" + id);

  } catch (error) {
    console.error(error);
    res.status(500).send("Error updating status");
  }
});

router.post("/:id/best-answer/:answerId", async function (req, res) {
  try {
    const id = Number(req.params.id);
    const answerId = Number(req.params.answerId);

    const question = await prisma.question.findUnique({
      where: { id: id }
    });

    if (!question) {
      return res.status(404).send("質問が見つかりません");
    }

    // 質問者本人か確認
    if (!req.session.userId ||
        question.userId !== req.session.userId) {
      return res.status(403).send("選択する権限がありません");
    }

    // この質問に属する回答か確認
    const answer = await prisma.answer.findFirst({
      where: {
        id: answerId,
        questionId: id
      }
    });

    if (!answer) {
      return res.status(404).send("回答が見つかりません");
    }

    // ベストアンサーと解決状態を更新
    await prisma.question.update({
      where: { id: id },
      data: {
        bestAnswerId: answerId,
        resolved: true
      }
    });

    res.redirect("/detail/" + id);

  } catch (error) {
    console.error(error);
    res.status(500).send("Error selecting best answer");
  }
});

module.exports = router;
