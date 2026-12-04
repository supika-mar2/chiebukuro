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
        answers: true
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

module.exports = router;
