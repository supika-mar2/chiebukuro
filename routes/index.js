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
    console.log(questions); // 確認
    res.render("index", { questions: questions });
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

    console.log("検索ワード:", searchWord); // 確認

    const result = await prisma.question.findMany({ 
      where: {
        OR: [{ title: { contains: searchWord }},
           { question: { contains: searchWord }}
        ],
        ...(categories.length > 0 && {
          category: { in: categories }
        }),
      },
      orderBy: {
        createdAt: "desc"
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
    console.log(req.body); // 確認
    const { title, name, question, category } = req.body;

    await prisma.question.create({
      data: {
        title: title,
        name: name,
        question: question,
        category: category,
      }
    });
    res.redirect("/");
  } catch (error) {
    console.error(error);
    res.status(500).send("Error creating question");
  }
});

module.exports = router;
