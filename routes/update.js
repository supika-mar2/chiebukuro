var express = require("express");
var router = express.Router();

const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

router.get("/:id", async function (req, res, next) {
  const question = await prisma.question.findUnique({
    where: {
      id: Number(req.params.id)
    }
  });

  if (!question) {
    return res.status(404).send("質問が見つかりません");
  }

  res.render("update", { question: question });
});

router.post("/:id", async function (req, res, next) {
  await prisma.question.update({
    where: {
      id: Number(req.params.id)
    },
    data: {
      title: req.body.title,
      question: req.body.question
    }
  });

  res.redirect("/");
})

module.exports = router;
