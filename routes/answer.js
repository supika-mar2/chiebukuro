var express = require("express");
var router = express.Router();

const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

router.post("/:id", async function (req, res) {
  try {
    const questionId = Number(req.params.id);
    const { name, answer } = req.body;

    await prisma.answer.create({
      data: {
        name: name,
        answer: answer,
        questionId: questionId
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
    const deletedAnswer = await prisma.answer.delete({
      where: {id: id}
    })

    res.redirect("/detail/" + deletedAnswer.questionId);
  } catch (error) { 
    console.error(error);
    res.status(500).send("Error deleting answer");
  }
});

module.exports = router;
