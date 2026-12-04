var express = require("express");
var router = express.Router();

const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

router.post("/:id", async function (req, res, next) {
  try {
    await prisma.question.delete({
      where: {
        id: Number(req.params.id)
      }
    });

    res.redirect("/");
  } catch (error) { 
    console.error(error);
    res.status(500).send("Error deleting question");
  }
});

module.exports = router;
