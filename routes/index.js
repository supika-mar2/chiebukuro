var express = require("express");
var router = express.Router();

console.log("DATABASE_URL exists:", Boolean(process.env.DATABASE_URL));
console.log("POSTGRES_PRISMA_URL exists:", Boolean(process.env.POSTGRES_PRISMA_URL));
console.log("VERCEL_ENV:", process.env.VERCEL_ENV);

const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

/* GET home page. */
router.get("/", async function (req, res, next) {
  try {
    const questions = await prisma.question.findMany({
      orderBy: {
        createdAt:"desc"
      }
    });

    let unreadCount = 0;

    if (req.session.userId) {
      unreadCount = await prisma.notification.count({
      where: {
        userId: req.session.userId,
        isRead: false
      }
    });
  }
    res.render("index", {
      questions: questions,
      unreadCount: unreadCount
    });
  } catch (error) {
    console.error(error);
    res.status(500).send("Error fetching data");
  }
});

router.post("/search", async function (req, res, next) {
  try {
    console.log("受信データ：", req.body); // 確認

    const searchWord = req.body.searchWord;
    const categories = [req.body.category ?? []].flat();
    const resolved = req.body.resolved;
    const sort = req.body.sort;
    
    console.log("検索ワード:", searchWord); // 確認

    const result = await prisma.question.findMany({ 
      where: {
        OR: [{ title: { contains: searchWord }},
           { question: { contains: searchWord }}
        ],
        ...(categories.length > 0 && {
          category: { in: categories }
        }),
        ...(resolved === "true" && {
          resolved: true
        }),
        ...(resolved === "false" && {
          resolved: false
        })
      },
      orderBy: sort === "answers" 
      ? { answers: { _count: "desc" }}
      : { createdAt: "desc" },

      include: {
        _count: {
          select: { answers: true }
        }
      }
    });

    console.log("検索結果:", result); // 確認

    res.render("search", { 
      searchWord: searchWord, 
      categories: categories,
      result: result
    });
  } catch (error) {
    console.error(error);
    res.status(500).send("Error fetching data");
  }
});

router.post("/", async function (req, res) {
  try {
    if (!req.session.userId) {
      return res.redirect("/auth/login");
    }
    const { title, name, question, category } = req.body;

    await prisma.question.create({
      data: {
        title: title,
        name: req.session.username,
        question: question,
        category: category,
        userId: req.session.userId
      }
    });
    res.redirect("/");
  } catch (error) {
    console.error(error);
    res.status(500).send("Error creating question");
  }
});

module.exports = router;
