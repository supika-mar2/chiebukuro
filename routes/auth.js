const express = require("express");
const router = express.Router();
const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

// アカウント登録ページを表示
router.get("/register", function (req, res) {
  res.render("register");
});

// アカウント登録処理
router.post("/register", async function (req, res) {
  try {
    const { username, password } = req.body;

    // 入力内容の確認
    if (
      typeof username !== "string" ||
      !username.trim() ||
      typeof password !== "string" ||
      password.length < 8 ||
      Buffer.byteLength(password, "utf8") > 72
    ) {
      return res.status(400).send("入力内容を確認してください");
    }

    // ユーザー名の重複確認
    const existingUser = await prisma.user.findUnique({
      where: { username: username.trim() }
    });

    if (existingUser) {
      return res.status(400).send("このユーザー名は既に使われています");
    }

    // パスワードをハッシュ化
    const hashedPassword = await bcrypt.hash(password, 12);

    // データベースに保存
    await prisma.user.create({
      data: {
        username: username.trim(),
        password: hashedPassword
      }
    });

    res.redirect("/");

  } catch (error) {
    if (error.code === "P2002") {
      return res.status(400).send("このユーザー名は既に使われています");
    }

    console.error(error);
    res.status(500).send("Error registering user");
  }
});

// ログインページの表示
router.get("/login", function (req, res) {
  res.render("login");
});

// ログイン処理
router.post("/login", async function (req, res) {
  try {
    const { username, password } = req.body;

    if (
      typeof username !== "string" ||
      typeof password !== "string" ||
      Buffer.byteLength(password, "utf8") > 72
    ) {
      return res.status(400).send("入力内容を確認してください");
    }

    // ユーザーを検索
    const user = await prisma.user.findUnique({
      where: { username: username.trim() }
    });

    // ユーザーが存在するか確認
    if (!user) {
      return res.status(401).send("ユーザー名またはパスワードが違います");
    }

    // パスワードの照合
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).send("ユーザー名またはパスワードが違います");
    }

    // Sessionを新しく発行する
    req.session.regenerate(function (error) {
      if (error) {
        return res.status(500).send("Session error");
      }

      req.session.userId = user.id;
      req.session.username = user.username;

      req.session.save(function (error) {
        if (error) {
          return res.status(500).send("Session error");
        }

        res.redirect("/");
      });
    });

  } catch (error) {
    console.error(error);
    res.status(500).send("Error logging in");
  }
});

router.post("/logout", function (req, res) {
  req.session.destroy(function (error) {
    if (error) {
      return res.status(500).send("Error logging out");
    }

    res.clearCookie("connect.sid");
    res.redirect("/");
  });
});

module.exports = router;
