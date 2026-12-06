var express = require("express");
var router = express.Router();

const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

router.post("/:id", async function (req, res) {
  try {
    const questionId = Number(req.params.id);
    const userId = req.session.userId;

    // ログイン確認
    if (!userId) {
      return res.redirect("/auth/login");
    }

    // 質問の情報を取得
    const question = await prisma.question.findUnique({
      where: { id: questionId }
    });

    if (!question) {
      return res.status(404).send("質問が見つかりません");
    }

    await prisma.$transaction(async (tx) => {

      // 回答を保存
      await tx.answer.create({
        data: {
          name: req.session.username,
          answer: req.body.answer,
          questionId: questionId,
          userId: userId
        }
      });

      // 質問者に通知を送る
      if (question.userId && question.userId !== userId) {
        await tx.notification.create({
          data: {
            userId: question.userId,
            questionId: questionId,
            message: req.session.username +
              "さんがあなたの質問に回答しました"
          }
        });
      }

    });

    res.redirect("/detail/" + questionId);

  } catch (error) {
    console.error(error);
    res.status(500).send("Error creating answer");
  }
});

router.post("/delete/:id", async function (req, res) {
  try {
    const id = Number(req.params.id);

    const answer = await prisma.answer.findUnique({
      where: { id: id }
    });

    if (!answer) {
      return res.status(404).send("回答が見つかりません");
    }

    // 権限チェック
    if (!req.session.userId ||
        answer.userId !== req.session.userId) {
      return res.status(403).send("削除する権限がありません");
    }

    await prisma.$transaction(async (tx) => {
      await tx.question.updateMany({
        where: {
          bestAnswerId: id
        },
        data: {
          bestAnswerId: null,
          resolved: false
        }
      });

      await tx.answer.delete({
        where: { id: id }
      });
    });

    res.redirect("/detail/" + answer.questionId);

  } catch (error) {
    console.error(error);
    res.status(500).send("Error deleting answer");
  }
});

router.post("/like/:id", async function (req, res) {
  try {
    const answerId = Number(req.params.id);
    const userId = req.session.userId;

    // ログイン確認
    if (!userId) {
      return res.status(403).send("ログインしてください");
    }

    // 回答が存在するか確認
    const answer = await prisma.answer.findUnique({
      where: { id: answerId }
    });

    if (!answer) {
      return res.status(404).send("回答が見つかりません");
    }

    // すでにいいねしているか確認
    const like = await prisma.like.findUnique({
      where: {
        userId_answerId: {
          userId: userId,
          answerId: answerId
        }
      }
    });

    if (like) {
      // いいねを取り消す
      await prisma.like.delete({
        where: { id: like.id }
      });
    } else {
      // いいねを追加する
      await prisma.like.create({
        data: {
          userId: userId,
          answerId: answerId
        }
      });
    }

    res.redirect("/detail/" + answer.questionId);

  } catch (error) {
    console.error(error);
    res.status(500).send("Error updating like");
  }
});

module.exports = router;
