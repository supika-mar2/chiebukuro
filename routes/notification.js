var express = require("express");
var router = express.Router();

const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

router.get("/", async function (req, res) {
  try {
    const userId = req.session.userId;

    if (!userId) {
      return res.redirect("/auth/login");
    }

    const notifications = await prisma.notification.findMany({
      where: {
        userId: userId
      },
      include: {
        question: true
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    res.render("notification", { notifications });

  } catch (error) {
    console.error(error);
    res.status(500).send("Error fetching notifications");
  }
});

router.post("/read/:id", async function (req, res) {
  try {
    const id = Number(req.params.id);
    const userId = req.session.userId;

    if (!userId) {
      return res.redirect("/auth/login");
    }

    const notification = await prisma.notification.findFirst({
      where: {
        id: id,
        userId: userId
      }
    });

    if (!notification) {
      return res.status(404).send("通知が見つかりません");
    }

    await prisma.notification.update({
      where: { id: id },
      data: {
        isRead: true
      }
    });

    res.redirect("/detail/" + notification.questionId);

  } catch (error) {
    console.error(error);
    res.status(500).send("Error updating notification");
  }
});

module.exports = router;
