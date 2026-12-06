var express = require("express");
var router = express.Router();

const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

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
      return res.status(403).send("削除する権限がありません");
    }

    await prisma.question.delete({
      where: { id: id }
    });

    res.redirect("/");

  } catch (error) {
    console.error(error);
    res.status(500).send("Error deleting question");
  }
});

module.exports = router;
